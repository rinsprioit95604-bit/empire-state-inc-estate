# Deployment (Vercel + Supabase Cloud)

## 1. Database

Follow DATABASE_SETUP.md on the production Supabase project (migrations → seed → auth settings → SMTP). Create the first admin (ADMIN_SETUP.md).

## 2. Vercel

1. Import the GitHub repository in Vercel (framework preset: Next.js).
2. Add every variable from ENVIRONMENT_VARIABLES.md for **Production** (and Preview with a separate Supabase project if possible).
3. Deploy. Build command `next build`, output handled by Vercel.

## 3. Domain & SSL

Add the domain in Vercel → Domains, set the DNS records it shows, and wait for the certificate (automatic).
Update `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL / redirect URLs to the final domain, then redeploy.
HSTS is sent by the app; submit to the preload list only once you're sure every subdomain serves HTTPS.

## 4. Email

Verify the sending domain in Resend (SPF, DKIM, DMARC records), set `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL`.
Submit a test estimate and confirm both the customer confirmation and the admin alert arrive.

## 5. Google Tag Manager, GA4 and Google Ads

The site pushes these dataLayer events (each with `event_id` for deduplication):

| Event | When | Suggested conversion |
|---|---|---|
| `generate_lead` | Estimate submitted (thank-you page, fires once per inquiry) | Google Ads primary conversion, GA4 key event |
| `schedule` | Consultation requested | Google Ads conversion |
| `contact` | Contact form sent | Secondary |
| `phone_click` | Click on a `tel:` link (once a phone number is configured) | Google Ads "Phone call click" |
| `sign_up` | Account created | Secondary |
| `view_service` | Service / local landing page viewed | Audience building |
| `estimate_form_start`, `estimate_form_step` | Funnel analysis | — |

In GTM: create a GA4 Configuration tag, GA4 event tags for the events above, Google Ads Conversion tags using the
`event_id` as the transaction ID (prevents duplicates), and the Conversion Linker. Consent Mode v2 is already
initialised by the site; enable "Require additional consent" on ad tags. For call tracking, configure a Google forwarding
number in Google Ads or your call-tracking provider and put the tracking number in `company.ts` (or the
`tracking_settings` table once the Phase 4 settings page ships). "Qualified Lead" offline conversions are planned for Phase 5
(upload gclid + conversion time when an admin marks a lead qualified; gclid/gbraid/wbraid are already stored per lead).

## 6. Meta Pixel + Conversions API

Set `NEXT_PUBLIC_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN`. Use `META_CAPI_TEST_EVENT_CODE` to validate in Events
Manager → Test events, confirm browser and server `Lead` events show as **deduplicated**, then remove the test code.
Pixel and CAPI only run when the visitor has granted advertising consent.

## 7. Content Security Policy

CSP is sent as `Content-Security-Policy-Report-Only` (see `next.config.ts`). After launch, browse key pages with tags
live, fix any reported violations by adding hosts, then rename the header to `Content-Security-Policy`.

## 8. Production checks

- [ ] `/robots.txt` allows crawling on production only; `/sitemap.xml` lists all pages
- [ ] Submit sitemap in Google Search Console; verify the domain
- [ ] Estimate submission end-to-end (with a photo upload) → lead visible in `/admin`, emails received
- [ ] Register → verify email → earlier inquiry appears in dashboard
- [ ] Password reset flow
- [ ] Google sign-in (if enabled)
- [ ] Lighthouse mobile ≥ 90 performance on homepage and a local landing page
- [ ] Error monitoring: add Sentry (or Vercel Observability) and alerting on 5xx from `/api/*`

## Backups & recovery

Enable Supabase PITR on production, keep a weekly `pg_dump` off-platform, and document who can restore. Vercel keeps
every deployment — use "Instant Rollback" for a bad release.
