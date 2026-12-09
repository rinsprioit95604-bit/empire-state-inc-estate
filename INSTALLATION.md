# Installation

## Requirements

- Node.js 20.9+ (developed on Node 22)
- npm 10+
- A Supabase project (free tier works for development) — see DATABASE_SETUP.md
- Optional for `npm run db:test`: a local PostgreSQL 15+ with `psql`/`createdb` on your PATH

## Steps

```bash
git clone <your-repo-url> empire-state-inc
cd empire-state-inc
npm install
cp .env.example .env.local
```

Fill in at least:

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
IP_HASH_SALT=<openssl rand -hex 32>
```

Then:

```bash
npm run dev
```

Open http://localhost:3000.

## Running without a backend

The public site, 3D scenes and all content pages work with no environment variables. Forms show a clear
"temporarily unavailable" message and portal routes redirect to the login page. This is useful for design review.

## Fonts

Playfair Display and Manrope are self-hosted from `src/fonts/` (no Google Fonts request at runtime), loaded with
`next/font/local` for automatic preloading and zero layout shift.

## Next.js 16 notes

This project uses **Cache Components** (`cacheComponents: true`). Rules to keep in mind when adding pages:

- Anything that reads cookies, headers or the session must sit inside `<Suspense>` (see the dashboard pages).
- Use `"use cache"` + `cacheLife()` for shared data reads (`src/lib/public-data.ts`).
- Route segment configs like `runtime` and `dynamicParams` are not allowed.
- Middleware is called **proxy** (`src/proxy.ts`).
- Bundled docs: `node_modules/next/dist/docs/`.
