import { test, beforeEach, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/contact.js'
import { _resetMemory, LIMITS } from '../api/_lib/ratelimit.js'

// A fake Upstash (REST /pipeline) and a fake Resend behind one mocked fetch.
const REDIS_URL = 'https://fake-redis.upstash.io'
let store, sent, redisMode, resendMode
const ENV_KEYS = ['RESEND_API_KEY', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'VERCEL_ENV', 'KV_REST_API_URL', 'KV_REST_API_TOKEN']
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]))

async function fakeFetch(url, init) {
  if (url.startsWith(REDIS_URL)) {
    if (redisMode === 'down') return { ok: false, status: 500, json: async () => ({}) }
    if (redisMode === 'timeout') throw Object.assign(new Error('timeout'), { name: 'TimeoutError' })
    assert.equal(init.headers.Authorization, 'Bearer redis-token')
    const out = JSON.parse(init.body).map(([cmd, key, ...args]) => {
      if (cmd === 'INCR') { store.set(key, (store.get(key) || 0) + 1); return { result: store.get(key) } }
      if (cmd === 'EXPIRE') { assert.deepEqual(args.slice(1), ['NX']); return { result: 1 } }
      return { error: 'ERR unknown' }
    })
    return { ok: true, status: 200, json: async () => out }
  }
  if (url === 'https://api.resend.com/emails') {
    if (resendMode === 'fail') return { ok: false, status: 500, text: async () => 'down' }
    if (resendMode === 'timeout') throw Object.assign(new Error('timeout'), { name: 'TimeoutError' })
    sent.push(JSON.parse(init.body))
    return { ok: true, status: 200 }
  }
  throw new Error('unexpected fetch ' + url)
}

let ipCounter = 0
function call({ method = 'POST', body, ip = `10.0.0.${++ipCounter}`, headers = {} } = {}) {
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.code = code; return this },
    json(data) { this.data = data; return this },
  }
  return handler({ method, body, headers: { 'x-forwarded-for': ip, ...headers } }, res).then(() => res)
}
const valid = { name: 'Ada', email: 'ada@example.com', message: 'Hello from a test' }

beforeEach(() => {
  store = new Map(); sent = []; redisMode = 'ok'; resendMode = 'ok'; _resetMemory()
  Object.assign(process.env, {
    RESEND_API_KEY: 'resend-key', UPSTASH_REDIS_REST_URL: REDIS_URL,
    UPSTASH_REDIS_REST_TOKEN: 'redis-token', VERCEL_ENV: 'production',
  })
  mock.method(globalThis, 'fetch', fakeFetch)
  mock.method(console, 'error', () => {})
})
afterEach(() => {
  mock.restoreAll()
  for (const k of ENV_KEYS) if (savedEnv[k] === undefined) delete process.env[k]; else process.env[k] = savedEnv[k]
})

const logged = () => JSON.stringify(console.error.mock.calls.map((c) => c.arguments))

// Validation and spam protection
test('rejects non-POST requests', async () => {
  const res = await call({ method: 'GET' })
  assert.equal(res.code, 405)
  assert.equal(res.headers.Allow, 'POST')
})

test('requires a name and a message', async () => {
  assert.equal((await call({ body: { name: ' ', message: 'x' } })).code, 400)
  assert.equal((await call({ body: { name: 'x' } })).code, 400)
  assert.equal((await call({ body: ['not', 'an', 'object'] })).code, 400)
})

test('rejects a malformed email', async () => {
  assert.equal((await call({ body: { ...valid, email: 'nope' } })).code, 400)
})

test('rejects over-long fields instead of silently cutting them', async () => {
  assert.equal((await call({ body: { ...valid, message: 'a'.repeat(2001) } })).code, 400)
  assert.equal((await call({ body: { ...valid, name: 'a'.repeat(81) } })).code, 400)
  assert.equal(sent.length, 0)
})

test('rejects oversized request bodies with 413', async () => {
  const res = await call({ body: valid, headers: { 'content-length': String(9000) } })
  assert.equal(res.code, 413)
  assert.equal(sent.length, 0)
})

test('honeypot submissions report success but send nothing', async () => {
  const res = await call({ body: { ...valid, company: 'bot' } })
  assert.equal(res.code, 200)
  assert.equal(globalThis.fetch.mock.callCount(), 0)
})

test('line breaks in the name cannot inject into the subject', async () => {
  await call({ body: { ...valid, name: 'Ada\r\nBcc: x@evil.test' } })
  assert.equal(sent[0].subject, 'Portfolio message from Ada Bcc: x@evil.test')
})

// Delivery
test('sends a valid message with reply_to', async () => {
  const res = await call({ body: valid })
  assert.equal(res.code, 200)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].reply_to, 'ada@example.com')
  assert.equal(res.headers['Cache-Control'], 'no-store')
})

test('returns 503 when email is not configured', async () => {
  delete process.env.RESEND_API_KEY
  assert.equal((await call({ body: valid })).code, 503)
})

test('provider failure is reported as failure, never as success', async () => {
  resendMode = 'fail'
  const res = await call({ body: valid })
  assert.equal(res.code, 502)
  assert.notEqual(res.data.ok, true)
})

test('provider timeout is reported as failure', async () => {
  resendMode = 'timeout'
  assert.equal((await call({ body: valid })).code, 502)
})

// Distributed rate limiting
test('throttles the sixth message from one address, with Retry-After', async () => {
  for (let i = 0; i < LIMITS.perIp.max; i++) assert.equal((await call({ body: valid, ip: '1.1.1.1' })).code, 200)
  const res = await call({ body: valid, ip: '1.1.1.1' })
  assert.equal(res.code, 429)
  assert.equal(res.headers['Retry-After'], String(LIMITS.perIp.windowSec))
  assert.equal(sent.length, LIMITS.perIp.max)
  assert.equal((await call({ body: valid, ip: '2.2.2.2' })).code, 200)
})

test('the limit is shared across function instances (state lives in Redis)', async () => {
  for (let i = 0; i < LIMITS.perIp.max; i++) await call({ body: valid, ip: '3.3.3.3' })
  _resetMemory() // a cold start wipes per-instance memory...
  assert.equal((await call({ body: valid, ip: '3.3.3.3' })).code, 429) // ...but not the shared count
})

test('a daily cap protects the email quota across all addresses', async () => {
  for (let i = 0; i < LIMITS.daily.max; i++) assert.equal((await call({ body: valid })).code, 200)
  assert.equal((await call({ body: valid })).code, 429)
  assert.equal(sent.length, LIMITS.daily.max)
})

test('raw IP addresses are never stored', async () => {
  await call({ body: valid, ip: '203.0.113.7' })
  for (const key of store.keys()) assert.ok(!key.includes('203.0.113.7'), key)
})

test('fails closed in production when the limiter is missing', async () => {
  delete process.env.UPSTASH_REDIS_REST_URL
  const res = await call({ body: valid })
  assert.equal(res.code, 503)
  assert.equal(sent.length, 0)
})

test('fails closed when the limiter is down or slow', async () => {
  redisMode = 'down'
  assert.equal((await call({ body: valid })).code, 503)
  redisMode = 'timeout'
  assert.equal((await call({ body: valid })).code, 503)
  assert.equal(sent.length, 0)
})

test('local development falls back to an in-memory limiter', async () => {
  delete process.env.UPSTASH_REDIS_REST_URL
  process.env.VERCEL_ENV = 'development'
  assert.equal((await call({ body: valid })).code, 200)
})

test('accepts Vercel KV-style variable names', async () => {
  delete process.env.UPSTASH_REDIS_REST_URL; delete process.env.UPSTASH_REDIS_REST_TOKEN
  Object.assign(process.env, { KV_REST_API_URL: REDIS_URL, KV_REST_API_TOKEN: 'redis-token' })
  assert.equal((await call({ body: valid })).code, 200)
})

// Secrets and personal data
test('logs and responses never contain message content, emails or secrets', async () => {
  resendMode = 'fail'
  const res = await call({ body: valid })
  redisMode = 'down'
  await call({ body: valid })
  const text = logged() + JSON.stringify(res.data)
  for (const s of ['Hello from a test', 'ada@example.com', 'resend-key', 'redis-token']) {
    assert.ok(!text.includes(s), `leaked: ${s}`)
  }
})
