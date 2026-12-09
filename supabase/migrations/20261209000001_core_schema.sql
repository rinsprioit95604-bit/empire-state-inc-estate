-- Empire State Inc. — core schema
-- Tables, enums, helper functions, triggers. RLS policies live in the next migration.

-- ─────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────
create type public.app_role as enum ('admin', 'staff', 'customer');

-- One pipeline vocabulary shared by leads and projects so customers see consistent statuses.
create type public.pipeline_status as enum (
  'inquiry_received', 'under_review', 'consultation_scheduled', 'site_assessment',
  'estimate_prepared', 'proposal_sent', 'approved', 'project_scheduled',
  'in_progress', 'completed', 'cancelled', 'lost'
);

create type public.appointment_status as enum ('requested', 'confirmed', 'rescheduled', 'rejected', 'cancelled', 'completed');
create type public.appointment_type as enum ('consultation', 'site_assessment', 'walkthrough', 'other');
create type public.lead_source as enum ('estimate_form', 'contact_form', 'consultation_form', 'customer_portal', 'phone', 'manual', 'other');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.contact_method as enum ('phone', 'email', 'text', 'any');

-- ─────────────────────────────────────────────────────────────
-- Generic helpers
-- ─────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace function public.generate_code(prefix text)
returns text language sql volatile set search_path = '' as $$
  select prefix || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
$$;

-- ─────────────────────────────────────────────────────────────
-- 1. profiles
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  first_name  text check (char_length(first_name) <= 80),
  last_name   text check (char_length(last_name) <= 80),
  phone       text check (char_length(phone) <= 32),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index profiles_email_lower_idx on public.profiles (lower(email));

-- ─────────────────────────────────────────────────────────────
-- 2. user_roles
-- ─────────────────────────────────────────────────────────────
create table public.user_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.app_role not null,
  granted_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index user_roles_user_idx on public.user_roles (user_id);

-- Role helpers (SECURITY DEFINER so policies can call them without recursive RLS).
create or replace function public.has_role(_role public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = _role
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_role('admin');
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_role('staff') or public.has_role('admin');
$$;

-- ─────────────────────────────────────────────────────────────
-- 3. customer_profiles
-- ─────────────────────────────────────────────────────────────
create table public.customer_profiles (
  id                       uuid primary key references public.profiles (id) on delete cascade,
  preferred_contact_method public.contact_method not null default 'any',
  marketing_email_opt_in   boolean not null default false,
  sms_opt_in               boolean not null default false,
  notes                    text,  -- admin-only notes are kept in lead_notes; this is customer-provided
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- Saved property addresses (supporting table for customer_profiles)
create table public.customer_addresses (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.profiles (id) on delete cascade,
  label        text check (char_length(label) <= 60),
  street       text not null check (char_length(street) between 3 and 200),
  city         text not null check (char_length(city) <= 80),
  state        text not null default 'IN' check (char_length(state) = 2),
  zip          text not null check (zip ~ '^\d{5}(-\d{4})?$'),
  property_type text check (char_length(property_type) <= 60),
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index customer_addresses_customer_idx on public.customer_addresses (customer_id);

-- ─────────────────────────────────────────────────────────────
-- 4. staff_profiles
-- ─────────────────────────────────────────────────────────────
create table public.staff_profiles (
  id         uuid primary key references public.profiles (id) on delete cascade,
  job_title  text check (char_length(job_title) <= 80),
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 5. services
-- ─────────────────────────────────────────────────────────────
create table public.services (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name              text not null,
  short_description text,
  body              text,
  image_url         text,
  is_active         boolean not null default true,
  sort_order        int not null default 0,
  seo_title         text check (char_length(seo_title) <= 70),
  seo_description   text check (char_length(seo_description) <= 170),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 6. service_areas
-- ─────────────────────────────────────────────────────────────
create table public.service_areas (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  city            text not null,
  state           text not null default 'IN',
  county          text,
  intro           text,
  has_office      boolean not null default false,  -- never claim an office unless true
  is_active       boolean not null default true,
  sort_order      int not null default 0,
  seo_title       text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 7. leads
-- ─────────────────────────────────────────────────────────────
create table public.leads (
  id                uuid primary key default gen_random_uuid(),
  inquiry_code      text not null unique default public.generate_code('ESI'),
  customer_id       uuid references public.profiles (id) on delete set null,
  assigned_to       uuid references public.profiles (id) on delete set null,
  source            public.lead_source not null default 'estimate_form',
  status            public.pipeline_status not null default 'inquiry_received',
  is_qualified      boolean not null default false,
  lost_reason       text,
  next_follow_up_at timestamptz,

  first_name        text not null check (char_length(first_name) between 1 and 80),
  last_name         text not null check (char_length(last_name) between 1 and 80),
  email             text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone             text not null check (char_length(phone) between 7 and 32),
  preferred_contact public.contact_method not null default 'any',

  property_address  text check (char_length(property_address) <= 200),
  city              text check (char_length(city) <= 80),
  state             text check (char_length(state) = 2),
  zip               text check (zip ~ '^\d{5}(-\d{4})?$'),
  property_type     text check (char_length(property_type) <= 60),
  property_use      text check (property_use in ('residential', 'commercial')),

  service_id        uuid references public.services (id) on delete set null,
  service_slug      text,
  description       text check (char_length(description) <= 5000),
  budget_range      text check (char_length(budget_range) <= 60),
  desired_start     text check (char_length(desired_start) <= 60),
  timeline          text check (char_length(timeline) <= 60),
  additional_notes  text check (char_length(additional_notes) <= 5000),

  submission_hash   text,          -- for duplicate detection
  ip_hash           text,          -- salted hash; raw IPs are not stored
  user_agent        text,
  conversion_event_id text unique, -- shared with browser + server conversion events for dedup

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index leads_status_idx      on public.leads (status);
create index leads_assigned_idx    on public.leads (assigned_to);
create index leads_customer_idx    on public.leads (customer_id);
create index leads_service_idx     on public.leads (service_id);
create index leads_city_idx        on public.leads (lower(city));
create index leads_created_idx     on public.leads (created_at desc);
create index leads_email_idx       on public.leads (lower(email));
create index leads_submission_idx  on public.leads (submission_hash, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 8. lead_notes
-- ─────────────────────────────────────────────────────────────
create table public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete cascade,
  author_id  uuid references public.profiles (id) on delete set null,
  body       text not null check (char_length(body) between 1 and 5000),
  kind       text not null default 'note' check (kind in ('note', 'call', 'email', 'text', 'meeting', 'follow_up')),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 9. lead_activities (system timeline)
-- ─────────────────────────────────────────────────────────────
create table public.lead_activities (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete cascade,
  actor_id   uuid references public.profiles (id) on delete set null,
  type       text not null,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index lead_activities_lead_idx on public.lead_activities (lead_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 11. projects (before appointments, which reference it)
-- ─────────────────────────────────────────────────────────────
create table public.projects (
  id                  uuid primary key default gen_random_uuid(),
  project_code        text not null unique default public.generate_code('PRJ'),
  customer_id         uuid references public.profiles (id) on delete set null,
  lead_id             uuid references public.leads (id) on delete set null,
  assigned_to         uuid references public.profiles (id) on delete set null,
  name                text not null check (char_length(name) between 2 and 160),
  address             text,
  city                text,
  state               text default 'IN',
  zip                 text,
  service_id          uuid references public.services (id) on delete set null,
  description         text,
  status              public.pipeline_status not null default 'project_scheduled',
  progress_percent    int not null default 0 check (progress_percent between 0 and 100),
  start_date          date,
  expected_completion date,
  completed_at        timestamptz,
  internal_notes      text,
  is_portfolio        boolean not null default false,  -- publish as a showcase project (admin decides)
  portfolio_title     text,
  portfolio_summary   text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index projects_customer_idx on public.projects (customer_id);
create index projects_assigned_idx on public.projects (assigned_to);
create index projects_status_idx   on public.projects (status);

-- ─────────────────────────────────────────────────────────────
-- 10. appointments
-- ─────────────────────────────────────────────────────────────
create table public.appointments (
  id              uuid primary key default gen_random_uuid(),
  lead_id         uuid references public.leads (id) on delete cascade,
  customer_id     uuid references public.profiles (id) on delete set null,
  project_id      uuid references public.projects (id) on delete set null,
  assigned_to     uuid references public.profiles (id) on delete set null,
  type            public.appointment_type not null default 'consultation',
  status          public.appointment_status not null default 'requested',
  requested_date  date,
  requested_window text check (requested_window in ('morning', 'midday', 'afternoon', 'evening', 'flexible')),
  scheduled_start timestamptz,
  scheduled_end   timestamptz,
  meeting_mode    text not null default 'onsite' check (meeting_mode in ('onsite', 'phone', 'video')),
  address         text,
  customer_notes  text check (char_length(customer_notes) <= 2000),
  staff_notes     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (scheduled_end is null or scheduled_start is null or scheduled_end > scheduled_start)
);
create index appointments_lead_idx     on public.appointments (lead_id);
create index appointments_customer_idx on public.appointments (customer_id);
create index appointments_assigned_idx on public.appointments (assigned_to);
create index appointments_start_idx    on public.appointments (scheduled_start);

-- ─────────────────────────────────────────────────────────────
-- 12. project_updates
-- ─────────────────────────────────────────────────────────────
create table public.project_updates (
  id                  uuid primary key default gen_random_uuid(),
  project_id          uuid not null references public.projects (id) on delete cascade,
  author_id           uuid references public.profiles (id) on delete set null,
  title               text not null check (char_length(title) between 1 and 160),
  body                text check (char_length(body) <= 5000),
  progress_percent    int check (progress_percent between 0 and 100),
  visible_to_customer boolean not null default true,
  created_at          timestamptz not null default now()
);
create index project_updates_project_idx on public.project_updates (project_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 13. project_documents (also used for estimate-form uploads via lead_id)
-- ─────────────────────────────────────────────────────────────
create table public.project_documents (
  id                  uuid primary key default gen_random_uuid(),
  project_id          uuid references public.projects (id) on delete cascade,
  lead_id             uuid references public.leads (id) on delete cascade,
  uploaded_by         uuid references public.profiles (id) on delete set null,
  bucket              text not null default 'lead-uploads',
  storage_path        text not null unique,
  file_name           text not null,
  mime_type           text not null,
  size_bytes          bigint not null check (size_bytes > 0),
  category            text not null default 'document' check (category in ('photo', 'document', 'proposal', 'contract', 'invoice', 'permit', 'other')),
  visible_to_customer boolean not null default true,
  created_at          timestamptz not null default now(),
  check (project_id is not null or lead_id is not null)
);
create index project_documents_project_idx on public.project_documents (project_id);
create index project_documents_lead_idx    on public.project_documents (lead_id);

-- ─────────────────────────────────────────────────────────────
-- 14. project_images
-- ─────────────────────────────────────────────────────────────
create table public.project_images (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  bucket       text not null default 'public-media',
  storage_path text not null,
  alt_text     text not null check (char_length(alt_text) between 3 and 200),
  caption      text,
  kind         text not null default 'gallery' check (kind in ('gallery', 'before', 'after', 'progress')),
  is_public    boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
create index project_images_project_idx on public.project_images (project_id, sort_order);

-- ─────────────────────────────────────────────────────────────
-- 15. testimonials (genuine, approved reviews only)
-- ─────────────────────────────────────────────────────────────
create table public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  customer_id   uuid references public.profiles (id) on delete set null,
  project_id    uuid references public.projects (id) on delete set null,
  display_name  text not null check (char_length(display_name) between 2 and 80),
  city          text,
  body          text not null check (char_length(body) between 10 and 2000),
  rating        smallint check (rating between 1 and 5),
  source        text not null default 'direct' check (source in ('direct', 'google', 'facebook', 'other')),
  consent_to_publish boolean not null default false,
  is_approved   boolean not null default false,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (not is_published or (is_approved and consent_to_publish))
);

-- ─────────────────────────────────────────────────────────────
-- 16. blog_posts
-- ─────────────────────────────────────────────────────────────
create table public.blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null,
  excerpt         text,
  body            text not null default '',
  category        text not null check (category in (
                    'home-construction', 'kitchen-remodeling', 'bathroom-renovation', 'home-improvement',
                    'interior-design', 'construction-planning', 'home-maintenance')),
  cover_image_url text,
  cover_image_alt text,
  author_id       uuid references public.profiles (id) on delete set null,
  status          public.content_status not null default 'draft',
  published_at    timestamptz,
  seo_title       text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index blog_posts_status_idx on public.blog_posts (status, published_at desc);

-- ─────────────────────────────────────────────────────────────
-- 17. faqs
-- ─────────────────────────────────────────────────────────────
create table public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question     text not null,
  answer       text not null,
  category     text not null default 'general',
  service_slug text,
  area_slug    text,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 18. contact_messages
-- ─────────────────────────────────────────────────────────────
create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles (id) on delete set null,
  lead_id     uuid references public.leads (id) on delete set null,
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) <= 254),
  phone       text check (char_length(phone) <= 32),
  subject     text check (char_length(subject) <= 160),
  message     text not null check (char_length(message) between 5 and 5000),
  status      text not null default 'new' check (status in ('new', 'read', 'replied', 'archived', 'spam')),
  ip_hash     text,
  created_at  timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 19. notifications
-- ─────────────────────────────────────────────────────────────
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  title      text not null,
  body       text,
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- 20. campaign_attribution
-- ─────────────────────────────────────────────────────────────
create table public.campaign_attribution (
  id             uuid primary key default gen_random_uuid(),
  lead_id        uuid references public.leads (id) on delete cascade,
  user_id        uuid references public.profiles (id) on delete set null,
  touch          text not null default 'last' check (touch in ('first', 'last')),
  utm_source     text check (char_length(utm_source) <= 200),
  utm_medium     text check (char_length(utm_medium) <= 200),
  utm_campaign   text check (char_length(utm_campaign) <= 200),
  utm_term       text check (char_length(utm_term) <= 200),
  utm_content    text check (char_length(utm_content) <= 200),
  gclid          text check (char_length(gclid) <= 300),
  gbraid         text check (char_length(gbraid) <= 300),
  wbraid         text check (char_length(wbraid) <= 300),
  fbclid         text check (char_length(fbclid) <= 500),
  fbc            text check (char_length(fbc) <= 500),
  fbp            text check (char_length(fbp) <= 200),
  landing_page   text check (char_length(landing_page) <= 1000),
  referrer       text check (char_length(referrer) <= 1000),
  captured_at    timestamptz,
  created_at     timestamptz not null default now(),
  check (lead_id is not null or user_id is not null)
);
create index campaign_attribution_lead_idx     on public.campaign_attribution (lead_id);
create index campaign_attribution_user_idx     on public.campaign_attribution (user_id);
create index campaign_attribution_campaign_idx on public.campaign_attribution (utm_campaign);

-- ─────────────────────────────────────────────────────────────
-- 21. consent_records (append-only)
-- ─────────────────────────────────────────────────────────────
create table public.consent_records (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles (id) on delete set null,
  lead_id       uuid references public.leads (id) on delete set null,
  email         text,
  consent_type  text not null check (consent_type in (
                  'terms', 'privacy', 'marketing_email', 'sms',
                  'cookies_analytics', 'cookies_marketing')),
  granted       boolean not null,
  consent_text  text not null,
  source        text not null,          -- e.g. 'estimate_form', 'registration', 'cookie_banner', 'unsubscribe'
  ip_hash       text,
  user_agent    text,
  created_at    timestamptz not null default now()
);
create index consent_records_email_idx on public.consent_records (lower(email), consent_type, created_at desc);
create index consent_records_user_idx  on public.consent_records (user_id);

-- ─────────────────────────────────────────────────────────────
-- 22. audit_logs (append-only)
-- ─────────────────────────────────────────────────────────────
create table public.audit_logs (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,
  table_name text not null,
  record_id  text,
  old_data   jsonb,
  new_data   jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_table_idx on public.audit_logs (table_name, record_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- ─────────────────────────────────────────────────────────────
-- Supporting: rate limiting & tracking settings
-- ─────────────────────────────────────────────────────────────
create table public.rate_limits (
  key          text primary key,
  window_start timestamptz not null default now(),
  hits         int not null default 0
);

create or replace function public.check_rate_limit(_key text, _max int, _window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  current_hits int;
begin
  insert into public.rate_limits as rl (key, window_start, hits)
  values (_key, now(), 1)
  on conflict (key) do update
    set hits = case when rl.window_start < now() - make_interval(secs => _window_seconds) then 1 else rl.hits + 1 end,
        window_start = case when rl.window_start < now() - make_interval(secs => _window_seconds) then now() else rl.window_start end
  returning hits into current_hits;
  return current_hits <= _max;
end $$;

-- Admin-editable tracking IDs (public IDs only — secrets such as the Meta CAPI token stay in env vars).
create table public.tracking_settings (
  id                     int primary key default 1 check (id = 1),
  gtm_container_id       text check (gtm_container_id ~ '^GTM-[A-Z0-9]+$'),
  ga4_measurement_id     text check (ga4_measurement_id ~ '^G-[A-Z0-9]+$'),
  google_ads_id          text check (google_ads_id ~ '^AW-\d+$'),
  google_ads_labels      jsonb not null default '{}'::jsonb,  -- {"estimate_submit":"AbC...","phone_click":"..."}
  meta_pixel_id          text check (meta_pixel_id ~ '^\d{6,20}$'),
  google_business_url    text,
  tracking_phone_number  text,
  updated_by             uuid references public.profiles (id) on delete set null,
  updated_at             timestamptz not null default now()
);
insert into public.tracking_settings (id) values (1);

-- ─────────────────────────────────────────────────────────────
-- updated_at triggers
-- ─────────────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'customer_profiles', 'customer_addresses', 'staff_profiles', 'services', 'service_areas',
    'leads', 'projects', 'appointments', 'testimonials', 'blog_posts', 'faqs', 'tracking_settings'
  ] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────
-- New auth user → profile + customer role
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, first_name, last_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', split_part(new.raw_user_meta_data ->> 'full_name', ' ', 1)),
    coalesce(new.raw_user_meta_data ->> 'last_name', nullif(substr(new.raw_user_meta_data ->> 'full_name', strpos(new.raw_user_meta_data ->> 'full_name', ' ') + 1), '')),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;

  insert into public.customer_profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'customer') on conflict do nothing;

  if new.email_confirmed_at is not null then
    perform public.link_leads_to_user(new.id, new.email);
  end if;
  return new;
end $$;

-- Attach earlier anonymous inquiries to the account once the email is verified.
create or replace function public.link_leads_to_user(_user_id uuid, _email text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.leads set customer_id = _user_id
   where customer_id is null and lower(email) = lower(_email);
  update public.appointments a set customer_id = _user_id
   from public.leads l
   where a.lead_id = l.id and a.customer_id is null and l.customer_id = _user_id;
end $$;

create or replace function public.handle_user_email_confirmed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    perform public.link_leads_to_user(new.id, new.email);
  end if;
  if new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
create trigger on_auth_user_updated after update on auth.users
  for each row execute function public.handle_user_email_confirmed();

-- Staff profile row appears automatically when someone is granted staff/admin.
create or replace function public.handle_role_granted()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role in ('staff', 'admin') then
    insert into public.staff_profiles (id) values (new.user_id) on conflict (id) do nothing;
  end if;
  return new;
end $$;
create trigger on_role_granted after insert on public.user_roles
  for each row execute function public.handle_role_granted();

-- ─────────────────────────────────────────────────────────────
-- Column guards: RLS decides *which rows*; these decide *which columns* non-admins may change.
-- ─────────────────────────────────────────────────────────────
create or replace function public.guard_columns()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  allowed text[] := tg_argv::text[];
begin
  -- service role / migrations (no JWT) and admins are unrestricted
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;
  if (to_jsonb(new) - allowed - 'updated_at') is distinct from (to_jsonb(old) - allowed - 'updated_at') then
    raise exception 'You are not allowed to change these fields on %', tg_table_name
      using errcode = '42501';
  end if;
  return new;
end $$;

-- Staff on assigned leads: status, qualification, follow-up only.
create trigger guard_leads before update on public.leads
  for each row execute function public.guard_columns('status', 'is_qualified', 'lost_reason', 'next_follow_up_at');
-- Staff on assigned projects: progress only.
create trigger guard_projects before update on public.projects
  for each row execute function public.guard_columns('status', 'progress_percent', 'completed_at');
-- Staff on assigned appointments: scheduling fields only.
create trigger guard_appointments before update on public.appointments
  for each row execute function public.guard_columns('status', 'scheduled_start', 'scheduled_end', 'staff_notes', 'meeting_mode');
-- Users on own profile: cannot change their email here (comes from auth).
create trigger guard_profiles before update on public.profiles
  for each row execute function public.guard_columns('first_name', 'last_name', 'phone', 'avatar_url');
-- Customers on own customer profile.
create trigger guard_customer_profiles before update on public.customer_profiles
  for each row execute function public.guard_columns('preferred_contact_method', 'marketing_email_opt_in', 'sms_opt_in', 'notes');
-- Notifications: users may only mark read.
create trigger guard_notifications before update on public.notifications
  for each row execute function public.guard_columns('read_at');

-- ─────────────────────────────────────────────────────────────
-- Activity + audit triggers
-- ─────────────────────────────────────────────────────────────
create or replace function public.log_lead_changes()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.lead_activities (lead_id, actor_id, type, details)
    values (new.id, (select auth.uid()), 'created', jsonb_build_object('source', new.source));
  elsif new.status is distinct from old.status then
    insert into public.lead_activities (lead_id, actor_id, type, details)
    values (new.id, (select auth.uid()), 'status_changed', jsonb_build_object('from', old.status, 'to', new.status));
  elsif new.assigned_to is distinct from old.assigned_to then
    insert into public.lead_activities (lead_id, actor_id, type, details)
    values (new.id, (select auth.uid()), 'assigned', jsonb_build_object('from', old.assigned_to, 'to', new.assigned_to));
  end if;
  return new;
end $$;
create trigger log_lead_changes after insert or update on public.leads
  for each row execute function public.log_lead_changes();

create or replace function public.audit_row()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor_id, action, table_name, record_id, old_data, new_data)
  values (
    (select auth.uid()), lower(tg_op), tg_table_name,
    coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id'),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'user_roles', 'leads', 'projects', 'appointments', 'services', 'service_areas',
    'testimonials', 'blog_posts', 'faqs', 'tracking_settings', 'project_documents'
  ] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.audit_row()', t);
  end loop;
end $$;

-- Customer-facing notification when a lead or project status changes.
create or replace function public.notify_status_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  label text := initcap(replace(new.status::text, '_', ' '));
  ref text;
begin
  if new.customer_id is null or new.status is not distinct from old.status then
    return new;
  end if;
  if tg_table_name = 'leads' then
    ref := new.inquiry_code;
    insert into public.notifications (user_id, title, body, link)
    values (new.customer_id, 'Inquiry ' || ref || ' updated', 'Status is now: ' || label, '/dashboard/requests');
  else
    insert into public.notifications (user_id, title, body, link)
    values (new.customer_id, 'Project update', 'Your project status is now: ' || label, '/dashboard/projects');
  end if;
  return new;
end $$;
create trigger notify_lead_status after update of status on public.leads
  for each row execute function public.notify_status_change();
create trigger notify_project_status after update of status on public.projects
  for each row execute function public.notify_status_change();
