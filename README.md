# Photography studio website with bookings and private client galleries

A website and studio-management system I designed and built for **Yemi Kings**, a portrait, editorial and wedding photographer in Lagos. It was built as a proposal and never launched, so it is shared here as a portfolio piece. Contact details and keys have been replaced with placeholders.

![Desktop](docs/screenshot-desktop.png)

<img src="docs/screenshot-mobile.png" alt="Mobile" width="280">

## Features
**Public site**
- Portfolio gallery with albums, plus Services, About and booking pages
- Session booking, with confirmation emails to the client and the studio
- **Password-protected private galleries**, where each client sees only their own photos. Gallery passwords are stored hashed and checked on the server

**Studio admin**
- Overview dashboard, bookings, sessions and per-session media
- Gallery and media-library management, private-gallery set-up, applications and email
- Page-hero editor and site settings

## Stack
React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · TanStack Query · Supabase (Postgres, Auth, Storage, Edge Functions) · Resend

## Run it locally
```sh
npm install
cp .env.example .env   # fill in your own Supabase values
npm run dev
```
Set the Edge Function secrets `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `ADMIN_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD`. None are committed.

---
Built by **[Isaac Omueti](https://isaacomueti.com)**, a founding engineer and full-stack product engineer. Open to roles, contracts and MVP builds: [dev@isaacomueti.com](mailto:dev@isaacomueti.com)
