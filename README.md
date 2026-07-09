# IKNOWSPOTFRONTEND

Public trip landing pages for Fikret — Vercel + Next.js.

- Trip links: `https://your-domain.com/t/{post_id}`
- API: Paopao `GET /v1/post?id=` (JwtLoose, no auth for public listings)

## Deploy (Vercel)

Root directory: **`.`** (repo root)

Set env vars from `.env.example`, then connect your domain.

## Local dev

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000/t/<post_id>`.
