# Contact form

`POST /api/contact` (Vercel function) emails a message to Hari through Resend.

| Concern | How it's handled |
|---|---|
| Abuse | 5 messages / 10 min per address and 50 / day overall, counted in Upstash Redis so every function instance shares one count. Honeypot field for bots. |
| Limiter outage | Fails closed (503) in production; the page then copies the visitor's message and points to email. |
| Input | Name ≤ 80, email ≤ 120, message ≤ 2,000 characters, body ≤ 8 KB; over-long input is rejected, not cut. Line breaks are stripped from the subject. |
| Timeouts | 2.5 s per limiter call, 8 s for the email provider. |
| Honest status | "Sent" appears only after Resend accepts the email; every failure says so. |
| Personal data | Nothing is stored or logged. The limiter keeps an HMAC of the IP for at most 10 minutes. Logs hold status codes only. |
| Secrets | Read from environment variables only; never in the repo or responses (tested). |
| Cost | Upstash free tier (500K commands/month) and Resend free tier (100 emails/day, 3,000/month); neither bills without a card. |

## Environment variables (Vercel → Project → Settings → Environment Variables)
- `RESEND_API_KEY`: Resend key with *Sending access* only.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: from the Upstash console, or added automatically by the Vercel Upstash integration (`KV_REST_API_*` names also work).
- Optional: `CONTACT_TO`, `CONTACT_FROM` (needs a domain verified in Resend).
