// Vercel Node.js serverless function: POST /api/contact
// Sends the message to Hari's inbox through Resend (https://resend.com).
//
// Environment variables (Vercel -> Project -> Settings -> Environment Variables). Never commit them.
//   RESEND_API_KEY            required. Resend API key with "Sending access" only.
//   UPSTASH_REDIS_REST_URL    required in production. Shared rate-limit store (free tier).
//   UPSTASH_REDIS_REST_TOKEN  required in production.
//   CONTACT_TO                optional. Defaults to the address below.
//   CONTACT_FROM              optional. A sender on a domain verified in Resend. The default test
//                             sender only delivers to the address the Resend account was created with.
//
// Nothing a visitor types is logged or stored: the message goes to the inbox and nowhere else.

import { checkLimits, checkLimitsInMemory } from './_lib/ratelimit.js'

const DEFAULT_TO = 'hariharanb953@gmail.com'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MAX = { body: 8 * 1024, name: 80, email: 120, message: 2000 }
const SEND_TIMEOUT_MS = 8000

const isProduction = () => process.env.VERCEL_ENV === 'production'
const oneLine = (s) => s.replace(/[\r\n\t]+/g, ' ')

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST.' })
  }
  if (Number(req.headers['content-length'] || 0) > MAX.body) {
    return res.status(413).json({ error: 'That message is too long.' })
  }

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const name = oneLine(String(body.name ?? '').trim())
  const email = String(body.email ?? '').trim()
  const message = String(body.message ?? '').trim()

  // Honeypot: bots fill the hidden "company" field. Pretend it worked, send nothing.
  if (body.company) return res.status(200).json({ ok: true })

  if (!name || !message) return res.status(400).json({ error: 'Add your name and your message.' })
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return res.status(400).json({ error: `Keep it under ${MAX.message} characters (name ${MAX.name}).` })
  }
  if (email && !EMAIL_RE.test(email)) return res.status(400).json({ error: 'That email address looks off.' })

  const key = process.env.RESEND_API_KEY
  if (!key) return res.status(503).json({ error: 'Email is not set up on this site yet.' })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  let limit = await checkLimits(ip)
  if (limit.reason === 'unconfigured' && !isProduction()) limit = checkLimitsInMemory(ip)
  if (!limit.ok) {
    if (limit.reason === 'ip' || limit.reason === 'daily') {
      res.setHeader('Retry-After', String(limit.retryAfter))
      return res.status(429).json({ error: 'Too many messages right now. Try again later or use email.' })
    }
    // Fail closed: without a working shared limiter the form could be abused.
    console.error('contact: rate limiter', limit.reason)
    return res.status(503).json({ error: 'The form is unavailable right now. Please use email.' })
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || DEFAULT_TO],
        ...(email ? { reply_to: email } : {}),
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n— ${name}${email ? ` <${email}>` : ''}`,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })
    if (!r.ok) {
      console.error('contact: provider status', r.status) // status only: no message content
      return res.status(502).json({ error: 'Could not send the message.' })
    }
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('contact: send failed', err && err.name)
    return res.status(502).json({ error: 'Could not send the message.' })
  }
}
