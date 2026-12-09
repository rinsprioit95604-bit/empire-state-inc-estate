# Empire State Inc. — Construction Business Platform

Website, customer portal and CRM foundation for **Empire State Inc.**, a full-service home construction and remodeling
company serving homeowners **throughout the state of Indiana** (Indiana only).

> **Status:** Phases 1–3 complete (architecture, public site with 3D experience, database + RLS, auth, estimate system,
> customer dashboard). Phase 4 (full admin CRM and staff portal) is next. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## What's included

| Area | Highlights |
|---|---|
| Public site | 134 statically generated pages: homepage, 15 service pages, 12 Indiana city pages, 48 city × service landing pages (unique copy each), projects, gallery, before/after, process, FAQ, blog, legal pages |
| Theme | Light by default with a dark/light toggle (remembered per browser, no flash on load). The 3D house switches between daytime and dusk lighting |
| Gallery | 18 animated before/after transformations: blueprint-to-colour reveal on scroll, hover wipe with gold scan line, auto-sweeping comparison slider with sparks, filterable lightbox (illustrations, clearly labelled) |
| WhatsApp alerts | Every estimate, consultation, contact and portal message is sent to the company WhatsApp via the Meta WhatsApp Cloud API — see [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md) |
| 3D & motion | Procedural Three.js house that drafts itself as a blueprint and then builds (hero), scroll-driven Blueprint → Construction → Completed sequence, Lenis smooth scroll, Framer Motion. Static SVG fallbacks for mobile, low-power devices, Save-Data and reduced motion |
| Lead capture | 4-step estimate form (validation, file uploads with magic-byte checks, duplicate detection, honeypot + timing + optional Turnstile CAPTCHA, DB rate limiting), consultation booking, contact form |
| Attribution | UTM / gclid / gbraid / wbraid / fbclid captured to first-party cookies by `src/proxy.ts`, stored with each lead (first + last touch) and with registrations |
| Tracking | GTM with Consent Mode v2, dataLayer conversion events with event IDs, Meta Pixel (consent-gated) + Meta Conversions API (server, deduplicated) |
| Accounts | Supabase Auth: email/password with verification, Google sign-in, password reset; earlier inquiries auto-link to the account after email verification |
| Customer portal | Overview, estimate requests with stage tracker, appointments, projects with progress & updates, documents (signed URLs), messages, notifications, profile/addresses/preferences/password |
| Admin | Role-gated `/admin` overview with live KPIs (full CRM in Phase 4) |
| Database | 22 required tables + supporting tables, RLS on every table, column-guard triggers, audit log, activity timeline, private storage buckets. **56 automated RLS checks** |
| SEO | Unique metadata, canonicals, sitemap, robots, breadcrumbs, Organization/Service/BreadcrumbList/Article schema — only verified facts emitted |

## No fake data

Every business fact (phone, email, address, license, insurance, years, reviews, project photos) lives in
`src/content/company.ts` as `null` until verified. The UI hides missing values, schema markup omits them, sample projects
are labelled "Illustration — not a completed project", and a site-wide demonstration notice shows until contact details are set.

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in Supabase keys (site runs without them; forms report "unavailable")
npm run dev                      # http://localhost:3000
```

Full setup: [INSTALLATION.md](INSTALLATION.md) → [DATABASE_SETUP.md](DATABASE_SETUP.md) → [ADMIN_SETUP.md](ADMIN_SETUP.md) →
[DEPLOYMENT.md](DEPLOYMENT.md). Variables: [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | Code quality |
| `npm run db:test` | Applies migrations to a throwaway local Postgres and runs the RLS test suite |
| `npm run db:seed:generate` | Regenerates `supabase/seed.sql` from `src/content/*` |
| `npm run create-admin -- <email> [first] [last]` | Creates or promotes the first administrator |

## Project structure

```
src/
  app/(site)/          public pages, auth pages (+ server actions)
  app/(portal)/        customer dashboard
  app/admin/           admin entry (Phase 4 expands)
  app/api/             estimate, consultation, contact, documents
  components/          layout, home sections, three (3D), forms, portal, ui
  content/             company facts, services, locations, copy  ← edit business content here
  lib/                 supabase clients, auth guards, analytics, seo, validation, server utilities
  proxy.ts             session refresh, portal gate, attribution capture
supabase/
  migrations/          schema, RLS, storage
  seed.sql             generated content seed
  tests/               local Supabase stub + RLS tests
scripts/               create-admin, seed generator, db test runner
```

## Before launch checklist

- [ ] Fill `src/content/company.ts` with verified details (phone, email, license, insurance…)
- [ ] Replace sample projects with real photographed projects; add genuine, consented testimonials
- [ ] Remove any service in `src/content/services.ts` the company does not provide
- [ ] Have an attorney review `/privacy-policy`, `/terms`, `/cookie-policy`
- [ ] Configure Resend domain, GTM container, Google Ads conversions, Meta Pixel + CAPI (see DEPLOYMENT.md)
- [ ] Switch CSP from Report-Only to enforced after verifying tags
