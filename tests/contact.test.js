import { test, beforeEach, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/contact.js'

let ipCounter = 0
const realKey = process.env.RESEND_API_KEY

function call({ method = 'POST', body, ip = `10.0.0.${++ipCounter}` } = {}) {
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.code = code; return this },
    json(data) { this.data = data; return this },
  }
  return handler({ method, body, headers: { 'x-forwarded-for': ip } }, res).then(() => res)
}
const valid = { name: 'Ada', email: 'ada@example.com', message: 'Hello' }

beforeEach(() => {
  process.env.RESEND_API_KEY = 'test-key'
  mock.method(globalThis, 'fetch', async () => ({ ok: true }))
  mock.method(console, 'error', () => {})
})
afterEach(() => {
  mock.restoreAll()
  if (realKey === undefined) delete process.env.RESEND_API_KEY
  else process.env.RESEND_API_KEY = realKey
})

test('rejects non-POST requests', async () => {
  const res = await call({ method: 'GET' })
  assert.equal(res.code, 405)
  assert.equal(res.headers.Allow, 'POST')
})

test('requires a name and a message', async () => {
  assert.equal((await call({ body: { name: ' ', message: 'x' } })).code, 400)
  assert.equal((await call({ body: { name: 'x' } })).code, 400)
})

test('rejects a malformed email', async () => {
  assert.equal((await call({ body: { ...valid, email: 'nope' } })).code, 400)
})

test('honeypot submissions report success but send nothing', async () => {
  const res = await call({ body: { ...valid, company: 'bot' } })
  assert.equal(res.code, 200)
  assert.equal(globalThis.fetch.mock.callCount(), 0)
})

test('sends a valid message with reply_to and a length cap', async () => {
  const res = await call({ body: { ...valid, message: 'a'.repeat(5000) } })
  assert.equal(res.code, 200)
  const sent = JSON.parse(globalThis.fetch.mock.calls[0].arguments[1].body)
  assert.equal(sent.reply_to, 'ada@example.com')
  assert.ok(sent.text.startsWith('a'.repeat(2000) + '\n'))
})

test('throttles the sixth message from one address', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call({ body: valid, ip: '1.1.1.1' })).code, 200)
  assert.equal((await call({ body: valid, ip: '1.1.1.1' })).code, 429)
})

test('returns 503 when email is not configured', async () => {
  delete process.env.RESEND_API_KEY
  assert.equal((await call({ body: valid })).code, 503)
})

test('returns 502 when the provider fails', async () => {
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 500, text: async () => 'down' }))
  assert.equal((await call({ body: valid })).code, 502)
})
