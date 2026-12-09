# Empire State Inc. — Technical Architecture

> Status: Phases 1–3 implemented (planning, public site, database/auth/estimate backend).
> Phases 4–8 (CRM UI, marketing integrations, full SEO pass, test suite, deployment) are planned below.

## 1. Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router, Cache Components) | Static shell for marketing pages, request-time data behind `<Suspense>` |
| Language | TypeScript (strict) | |
| Styling | Tailwind CSS v4 + CSS design tokens | Tokens in `src/app/globals.css` |
| Motion | Framer Motion, GSAP + ScrollTrigger, Lenis | All motion respects `prefers-reduced-motion` |
| 3D | Three.js via React Three Fiber + drei | Procedural house model, loaded only on the homepage, client-only, lazy |
| Data | Supabase (Postgres 15+, Auth, Storage) | RLS on every table |
| Validation | Zod (shared client/server schemas) | |
| Email | Resend (server-only) | Optional — app works without it, logs instead |
| Hosting | Vercel + Supabase Cloud (us-east-2) | |

## 2. Application roles

| Role | Where | Can do |
|---|---|---|
| `anonymous` | Public site | Read published content; submit estimate/contact/consultation forms through server routes |
| `customer` | `/dashboard` | Read/update own profile & addresses, see own leads, appointments, projects, documents, notifications |
| `staff` | `/staff` (Phase 4) | Read/update leads, appointments and projects **assigned to them**; add notes |
| `admin` | `/admin` (Phase 4) | Everything, including content, users, tracking settings, audit log |

Roles live in `public.user_roles` and are checked in SQL by `public.has_role()` / `public.is_admin()` (SECURITY DEFINER, `search_path` pinned). Nobody can grant themselves a role: `user_roles` is writable only by admins (or the service role during setup). There is **no public admin registration** — the first admin is created by `scripts/create-admin.mjs` using the service-role key (see `ADMIN_SETUP.md`).

## 3. Request flow — estimate submission

```
Browser (multi-step form, attribution from first-party cookie)
   │  POST multipart → /api/estimate
   ▼
Route handler (Node runtime)
   ├─ rate limit (IP + email, DB-backed)
   ├─ honeypot + minimum fill-time check + optional Turnstile CAPTCHA
   ├─ Zod validation + file type/size checks
   ├─ duplicate check (same email+service in last 10 min → returns existing inquiry ID)
   ├─ insert lead / campaign_attribution / consent_records (service role, server only)
   ├─ upload files → private bucket `lead-uploads/{lead_id}/…`
   ├─ lead_activities "created" row
   ├─ emails: customer confirmation + admin notification (Resend, if configured)
   └─ returns { inquiryId: "ESI-XXXXXX", eventId }  → thank-you page fires conversion once
```

The anonymous browser **never** writes to tables directly; inserts go through server routes with the service role, which keeps RLS strict (no anonymous insert policies).

## 4. Sitemap

```
/                                   Homepage (3D hero)
/about
/services                           Services index
/services/[slug]                    15 service pages
/locations                          Service areas index
/locations/[city]                   Indianapolis, Carmel, Fishers, Noblesville
/locations/[city]/[service]         16 local landing pages (4 cities × 4 services)
/projects                           Our Projects
/gallery                            Project Gallery
/before-after
/process
/why-choose-us
/contact
/estimate                           Multi-step free estimate
/estimate/thank-you
/consultation                       Schedule a consultation
/blog, /blog/[slug]
/faq
/privacy-policy, /terms, /accessibility, /cookie-policy
/login, /register, /forgot-password, /reset-password, /auth/callback, /auth/confirm
/dashboard/**                       Customer portal (auth required)
/staff/**                           Staff portal (Phase 4)
/admin/**                           Admin CRM (Phase 4)
/sitemap.xml, /robots.txt
```

## 5. Database

22 tables, see `supabase/migrations/` and `DATABASE_SETUP.md`. Key decisions:

- `profiles.id` = `auth.users.id`; a trigger creates `profiles`, `customer_profiles` and a `customer` role on sign-up.
- `leads` carries `customer_id` (nullable; linked automatically when a customer registers or logs in with the same verified email), `assigned_to` (staff), `status`, `inquiry_code` (human-friendly `ESI-` ID).
- Project status enum matches the brief exactly (Inquiry Received → Cancelled).
- Storage buckets are private; customers read only `{their lead/project id}/…` objects via RLS on `storage.objects`.
- `audit_logs` is append-only (no update/delete policies, trigger-written).

## 6. Content strategy (no fake data)

All business facts (phone, email, address, license, insurance, years, reviews, project photos) are read from `src/content/company.ts`, where every unknown value is `null`. Components hide anything that is `null` and show a visible **"Demonstration content"** badge on placeholder imagery and sample projects. No ratings, reviews, certifications or business hours are rendered or emitted in schema until real values are filled in. Visuals are procedural (3D/SVG) rather than stock or AI photos presented as real work.

## 7. Phase plan

| Phase | Scope | Status |
|---|---|---|
| 1 | Architecture, sitemap, schema, design system, roles | ✅ |
| 2 | Public site, 3D hero, animations, service + location pages | ✅ |
| 3 | Migrations, RLS, auth, estimate API, uploads, customer dashboard | ✅ |
| 4 | Admin CRM, staff portal, appointments, CMS editing (DB-backed content) | Next |
| 5 | GTM/GA4/Ads/Meta Pixel + CAPI wiring with consent mode, tracking settings page | Scaffolded (consent + attribution + dataLayer events done) |
| 6 | Blog CMS, full structured data audit, image pipeline | Partial |
| 7 | Automated tests (Playwright + SQL RLS tests) | RLS SQL tests done |
| 8 | Vercel deploy, domain, backups | Docs drafted |
