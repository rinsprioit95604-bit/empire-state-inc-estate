-- Empire State Inc. — Row Level Security
-- Principle: deny by default. Anonymous visitors only read published content.
-- All public form submissions go through server routes using the service role.

do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'user_roles', 'customer_profiles', 'customer_addresses', 'staff_profiles',
    'services', 'service_areas', 'leads', 'lead_notes', 'lead_activities', 'appointments',
    'projects', 'project_updates', 'project_documents', 'project_images', 'testimonials',
    'blog_posts', 'faqs', 'contact_messages', 'notifications', 'campaign_attribution',
    'consent_records', 'audit_logs', 'rate_limits', 'tracking_settings'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    -- Admins can do everything on every table except the append-only ones handled below.
    if t not in ('audit_logs', 'rate_limits', 'consent_records') then
      execute format('create policy admin_all on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    end if;
  end loop;
end $$;

-- Helper: is the current user the assigned staff member on a lead / project?
create or replace function public.is_assigned_lead(_lead_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leads where id = _lead_id and assigned_to = (select auth.uid()))
     and public.is_staff();
$$;

create or replace function public.is_assigned_project(_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = _project_id and assigned_to = (select auth.uid()))
     and public.is_staff();
$$;

create or replace function public.owns_lead(_lead_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leads where id = _lead_id and customer_id = (select auth.uid()));
$$;

create or replace function public.owns_project(_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = _project_id and customer_id = (select auth.uid()));
$$;

create or replace function public.is_portfolio_project(_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = _project_id and is_portfolio);
$$;

-- ── profiles ──────────────────────────────────────────────────
create policy profiles_self_select on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Staff can see the basic profile of customers on leads/projects assigned to them, and of other staff.
create policy profiles_staff_select on public.profiles for select to authenticated
  using (
    (select public.is_staff()) and (
      exists (select 1 from public.leads l where l.customer_id = profiles.id and l.assigned_to = (select auth.uid()))
      or exists (select 1 from public.projects p where p.customer_id = profiles.id and p.assigned_to = (select auth.uid()))
      or exists (select 1 from public.staff_profiles s where s.id = profiles.id)
    )
  );

-- ── user_roles: read own; only admins write (admin_all) ───────
create policy user_roles_self_select on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

-- ── customer_profiles / addresses ─────────────────────────────
create policy customer_profiles_self_select on public.customer_profiles for select to authenticated
  using (id = (select auth.uid()));
create policy customer_profiles_self_update on public.customer_profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy customer_addresses_self_all on public.customer_addresses for all to authenticated
  using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));

-- ── staff_profiles ────────────────────────────────────────────
create policy staff_profiles_staff_select on public.staff_profiles for select to authenticated
  using ((select public.is_staff()));

-- ── public content ────────────────────────────────────────────
create policy services_public_read on public.services for select to anon, authenticated using (is_active);
create policy service_areas_public_read on public.service_areas for select to anon, authenticated using (is_active);
create policy faqs_public_read on public.faqs for select to anon, authenticated using (is_published);
create policy blog_public_read on public.blog_posts for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy testimonials_public_read on public.testimonials for select to anon, authenticated
  using (is_published and is_approved and consent_to_publish);
create policy project_images_public_read on public.project_images for select to anon, authenticated
  using (is_public and (select public.is_portfolio_project(project_id)));

-- ── leads ─────────────────────────────────────────────────────
create policy leads_customer_select on public.leads for select to authenticated
  using (customer_id = (select auth.uid()));
create policy leads_staff_select on public.leads for select to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()));
create policy leads_staff_update on public.leads for update to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()))
  with check (assigned_to = (select auth.uid()));

-- ── lead_notes / lead_activities (internal — never customer-visible) ──
create policy lead_notes_staff_select on public.lead_notes for select to authenticated
  using ((select public.is_assigned_lead(lead_id)));
create policy lead_notes_staff_insert on public.lead_notes for insert to authenticated
  with check ((select public.is_assigned_lead(lead_id)) and author_id = (select auth.uid()));
create policy lead_activities_staff_select on public.lead_activities for select to authenticated
  using ((select public.is_assigned_lead(lead_id)));

-- ── appointments ──────────────────────────────────────────────
create policy appointments_customer_select on public.appointments for select to authenticated
  using (customer_id = (select auth.uid()));
create policy appointments_staff_select on public.appointments for select to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()));
create policy appointments_staff_update on public.appointments for update to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()))
  with check (assigned_to = (select auth.uid()));

-- ── projects ──────────────────────────────────────────────────
create policy projects_customer_select on public.projects for select to authenticated
  using (customer_id = (select auth.uid()));
create policy projects_staff_select on public.projects for select to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()));
create policy projects_staff_update on public.projects for update to authenticated
  using (assigned_to = (select auth.uid()) and (select public.is_staff()))
  with check (assigned_to = (select auth.uid()));

-- ── project_updates ───────────────────────────────────────────
create policy project_updates_customer_select on public.project_updates for select to authenticated
  using (visible_to_customer and (select public.owns_project(project_id)));
create policy project_updates_staff_select on public.project_updates for select to authenticated
  using ((select public.is_assigned_project(project_id)));
create policy project_updates_staff_insert on public.project_updates for insert to authenticated
  with check ((select public.is_assigned_project(project_id)) and author_id = (select auth.uid()));

-- ── project_documents ─────────────────────────────────────────
create policy project_documents_customer_select on public.project_documents for select to authenticated
  using (
    visible_to_customer and (
      (project_id is not null and (select public.owns_project(project_id)))
      or (lead_id is not null and (select public.owns_lead(lead_id)))
    )
  );
create policy project_documents_staff_select on public.project_documents for select to authenticated
  using (
    (project_id is not null and (select public.is_assigned_project(project_id)))
    or (lead_id is not null and (select public.is_assigned_lead(lead_id)))
  );

-- ── project_images ────────────────────────────────────────────
create policy project_images_customer_select on public.project_images for select to authenticated
  using ((select public.owns_project(project_id)));
create policy project_images_staff_all on public.project_images for all to authenticated
  using ((select public.is_assigned_project(project_id)))
  with check ((select public.is_assigned_project(project_id)));

-- ── contact_messages: admins (admin_all); customers read messages they sent while signed in ──
create policy contact_messages_self_select on public.contact_messages for select to authenticated
  using (customer_id = (select auth.uid()));

-- ── notifications ─────────────────────────────────────────────
create policy notifications_self_select on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy notifications_self_update on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ── campaign_attribution: admins (admin_all) + staff on assigned leads ──
create policy attribution_staff_select on public.campaign_attribution for select to authenticated
  using (lead_id is not null and (select public.is_assigned_lead(lead_id)));

-- ── consent_records: append-only; admins read, users read their own ──
create policy consent_admin_select on public.consent_records for select to authenticated
  using ((select public.is_admin()));
create policy consent_self_select on public.consent_records for select to authenticated
  using (user_id = (select auth.uid()));
create policy consent_self_insert on public.consent_records for insert to authenticated
  with check (user_id = (select auth.uid()));

-- ── audit_logs: admins read only. Rows written by SECURITY DEFINER triggers. ──
create policy audit_admin_select on public.audit_logs for select to authenticated
  using ((select public.is_admin()));

-- ── rate_limits: no policies → only service role (bypasses RLS) ──
revoke all on public.rate_limits from anon, authenticated;
revoke execute on function public.check_rate_limit(text, int, int) from public, anon, authenticated;

-- ── tracking_settings: public IDs are needed by the site; served via server code, admins edit ──

-- Internal trigger/helper functions should not be callable over the REST API.
revoke execute on function public.link_leads_to_user(uuid, text) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_user_email_confirmed() from public, anon, authenticated;
revoke execute on function public.handle_role_granted() from public, anon, authenticated;
revoke execute on function public.guard_columns() from public, anon, authenticated;
revoke execute on function public.log_lead_changes() from public, anon, authenticated;
revoke execute on function public.audit_row() from public, anon, authenticated;
revoke execute on function public.notify_status_change() from public, anon, authenticated;
