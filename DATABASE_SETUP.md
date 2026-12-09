# Database Setup (Supabase / PostgreSQL)

## 1. Create the project

Create a Supabase project (recommended region: **us-east-2 / Ohio**, closest to Indiana). Note the project URL, the
publishable key and the secret (service-role) key from **Project Settings → API**.

## 2. Apply migrations

Migrations live in `supabase/migrations/` and must run in order:

| File | Contents |
|---|---|
| `20261209000001_core_schema.sql` | Enums, 25 tables, helper functions, triggers (profile creation, lead linking, column guards, activity + audit logging, customer notifications) |
| `20261209000002_rls_policies.sql` | Row Level Security for every table |
| `20261209000003_storage.sql` | Storage buckets (`lead-uploads`, `project-files` private; `public-media` public) and object policies |

**Option A — Supabase CLI**

```bash
npx supabase link --project-ref <ref>
npx supabase db push
psql "$DATABASE_URL" -f supabase/seed.sql
```

**Option B — SQL editor:** paste each migration file in order, then `supabase/seed.sql`.

## 3. Seed content

`supabase/seed.sql` contains the 15 services, 4 service areas and 68 FAQs from `src/content/`. It is idempotent.
Regenerate after editing content: `npm run db:seed:generate`. No reviews, projects or blog posts are seeded.

## 4. Auth configuration (Dashboard → Authentication)

- **URL configuration:** Site URL = your production URL; add `http://localhost:3000/**` and your preview domain to redirect URLs.
- **Email templates:** point links at the confirm route, for example (Confirm signup):
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/dashboard`
  Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
- **SMTP:** configure Resend SMTP (smtp.resend.com) so auth emails come from your domain.
- **Google provider:** enable, add OAuth client ID/secret from Google Cloud, then set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
- **Password policy:** minimum 10 characters (the app also enforces letters + numbers).

## Tables

Required by the brief: `profiles, user_roles, customer_profiles, staff_profiles, services, service_areas, leads, lead_notes,
lead_activities, appointments, projects, project_updates, project_documents, project_images, testimonials, blog_posts, faqs,
contact_messages, notifications, campaign_attribution, consent_records, audit_logs`.
Supporting: `customer_addresses` (saved property addresses), `rate_limits` (form throttling), `tracking_settings` (admin-editable public tag IDs).

## Security model

- **Anonymous visitors** read only active services/areas, published FAQs/posts, approved+consented testimonials and public portfolio images. They cannot write anything directly — forms post to server routes that validate and insert with the service role.
- **Customers** see only rows where `customer_id = auth.uid()`; internal notes, activities and attribution are never visible to them.
- **Staff** see and update only leads/projects/appointments assigned to them. Column-guard triggers restrict *which fields* they may change (e.g. status and progress, not contact details or assignment).
- **Admins** manage everything. Roles are granted only by admins or the service role — never self-assigned.
- `audit_logs` and `consent_records` are append-only. Raw IP addresses are never stored (salted hashes only).
- Storage objects are readable by customers only when a matching `project_documents` row is marked `visible_to_customer` and belongs to them.

## Testing RLS locally

```bash
npm run db:test
```

Creates a throwaway local database, stubs the Supabase `auth`/`storage` schemas (`supabase/tests/00_local_supabase_stub.sql`),
applies migrations + seed, and runs 56 permission checks across anonymous, customer, staff and admin roles. The stub is for
local testing only — never run it against a Supabase project.

## Backups

Supabase Pro includes daily backups; enable **Point-in-Time Recovery** for production. Additionally schedule a weekly
logical dump (`pg_dump --no-owner`) to separate storage, and export Storage buckets periodically. Test a restore at least quarterly.
