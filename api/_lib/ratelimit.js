// Distributed rate limiter for serverless functions, backed by Upstash Redis over its REST API.
// No SDK: one fetch per check, so the site gains no new dependency.
//
// Environment (set by Vercel's Upstash integration, or by hand):
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN   (or KV_REST_API_URL / KV_REST_API_TOKEN)
//
// Privacy: IP addresses are never stored. Keys hold an HMAC of the IP (keyed with the Redis token,
// so they can't be reversed by hashing every IPv4 address) and expire with their window.

import { createHmac } from 'node:crypto'

export const LIMITS = {
  perIp: { max: 5, windowSec: 10 * 60 }, // 5 messages per 10 minutes per address
  daily: { max: 50, windowSec: 24 * 60 * 60 }, // keeps well inside Resend's free 100/day
}

export function redisConfig(env = process.env) {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null
}

export function ipKey(ip, secret) {
  return 'contact:ip:' + createHmac('sha256', secret).update(String(ip)).digest('hex').slice(0, 32)
}

async function incrWithExpiry(cfg, key, windowSec, timeoutMs) {
  const r = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, windowSec, 'NX'], // set the window once, on the first hit
    ]),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!r.ok) throw new Error(`redis http ${r.status}`)
  const out = await r.json()
  if (!Array.isArray(out) || out.some((x) => x && x.error)) throw new Error('redis command error')
  const count = Number(out[0].result)
  if (!Number.isFinite(count)) throw new Error('redis bad result')
  return count
}

/**
 * Returns { ok: true } or { ok: false, reason } where reason is
 * 'ip' | 'daily' (limit hit), 'unconfigured' or 'unavailable' (store missing or failing).
 */
export async function checkLimits(ip, { env = process.env, now = new Date(), timeoutMs = 2500 } = {}) {
  const cfg = redisConfig(env)
  if (!cfg) return { ok: false, reason: 'unconfigured' }
  try {
    const perIp = await incrWithExpiry(cfg, ipKey(ip, cfg.token), LIMITS.perIp.windowSec, timeoutMs)
    if (perIp > LIMITS.perIp.max) return { ok: false, reason: 'ip', retryAfter: LIMITS.perIp.windowSec }
    const day = now.toISOString().slice(0, 10)
    const daily = await incrWithExpiry(cfg, `contact:day:${day}`, LIMITS.daily.windowSec * 2, timeoutMs)
    if (daily > LIMITS.daily.max) return { ok: false, reason: 'daily', retryAfter: LIMITS.daily.windowSec }
    return { ok: true }
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
}

// Local development only (`vercel dev`, tests): a per-process fallback. Never used in production.
const memory = new Map()
export function checkLimitsInMemory(ip, now = Date.now()) {
  const recent = (memory.get(ip) || []).filter((t) => now - t < LIMITS.perIp.windowSec * 1000)
  recent.push(now)
  memory.set(ip, recent)
  return recent.length > LIMITS.perIp.max ? { ok: false, reason: 'ip', retryAfter: LIMITS.perIp.windowSec } : { ok: true }
}
export function _resetMemory() { memory.clear() }
