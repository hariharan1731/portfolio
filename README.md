# Hariharan B — Portfolio

[![ci](https://github.com/hariharan1731/portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hariharan1731/portfolio/actions/workflows/ci.yml)

React (Vite) front end + a Node serverless function for the contact form, built for Vercel. [Live site](https://proj-three-kappa.vercel.app)

![Portfolio home page](docs/screenshot.png)

```
src/          React app (App.jsx, components.jsx, hooks.js, data.js, styles.css)
api/contact.js  Node function: POST /api/contact -> emails you through Resend
```

## Run it locally

```bash
npm install
npm run dev          # front end only, http://localhost:5173
```

The contact form falls back to copying the message when no API is running. To test the real function too:

```bash
cp .env.example .env     # add your Resend key
npx vercel dev           # front end + /api/contact together
```

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, choose **Add New → Project**, import the repo. Vercel detects Vite on its own: build command `npm run build`, output `dist`.
3. Under **Settings → Environment Variables**, add `RESEND_API_KEY` (free key from resend.com). Optionally add `CONTACT_TO`.
4. Deploy. Every push to `main` redeploys.

Or from the terminal: `npx vercel --prod`.

Resend's default test sender only delivers to the email you signed up to Resend with. To send to any address, verify a domain in Resend and set `CONTACT_FROM`.

## Edit your content

Everything you'd change lives in `src/data.js` (projects, skills, achievements, links) and the text in `src/App.jsx`.

## Architecture

```mermaid
flowchart LR
  V[Visitor] --> S[React + Vite static site]
  S -->|POST /api/contact| F[Vercel serverless function]
  F -->|validate, honeypot, throttle| R[Resend API]
  R --> M[Inbox]
```

## Contact API

`POST /api/contact` with JSON `{ "name", "message", "email"? }`.

| Status | Meaning |
|---|---|
| 200 | Sent |
| 400 | Missing name or message, or malformed email |
| 405 | Method other than POST |
| 429 | More than 5 messages in 10 minutes from one address (per warm instance) |
| 502 | The email provider failed |
| 503 | `RESEND_API_KEY` is not set |

## Checks

```bash
npm run lint   # ESLint
npm test       # contact API unit tests (node:test)
npm run e2e    # Playwright on desktop + mobile, with an axe-core WCAG 2.1 AA scan
```
