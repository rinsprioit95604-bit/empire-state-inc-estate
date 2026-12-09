-- RLS / permission tests. Run after migrations:  npm run db:test
-- Every check raises an exception on failure; the script ends with "ALL RLS TESTS PASSED".
\set ON_ERROR_STOP 1
begin;

-- ── Fixtures (as superuser = service role) ───────────────────
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local', now(), '{"first_name":"Ada","last_name":"Admin"}'),
  ('00000000-0000-0000-0000-000000000051', 'staff1@test.local', now(), '{"full_name":"Sam Staff"}'),
  ('00000000-0000-0000-0000-000000000052', 'staff2@test.local', now(), '{}'),
  ('00000000-0000-0000-0000-0000000000c1', 'cust1@test.local', now(), '{"first_name":"Cara"}'),
  ('00000000-0000-0000-0000-0000000000c2', 'cust2@test.local', null, '{}');

insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-00000000000a', 'admin'),
  ('00000000-0000-0000-0000-000000000051', 'staff'),
  ('00000000-0000-0000-0000-000000000052', 'staff');

-- Lead submitted anonymously BEFORE cust2 registered → should link on email confirmation.
insert into public.leads (id, first_name, last_name, email, phone, assigned_to, city, service_slug) values
  ('11111111-0000-0000-0000-000000000001', 'Cara', 'One', 'CUST1@test.local', '3175550100', '00000000-0000-0000-0000-000000000051', 'Carmel', 'kitchen-remodeling'),
  ('11111111-0000-0000-0000-000000000002', 'Cy', 'Two', 'cust2@test.local', '3175550101', '00000000-0000-0000-0000-000000000052', 'Fishers', 'roofing-services'),
  ('11111111-0000-0000-0000-000000000003', 'Anon', 'Three', 'anon@test.local', '3175550102', null, 'Noblesville', 'basement-finishing');

-- cust1 existed already but lead inserted afterwards — link explicitly like the app does on login.
select public.link_leads_to_user('00000000-0000-0000-0000-0000000000c1', 'cust1@test.local');

insert into public.lead_notes (lead_id, author_id, body) values
  ('11111111-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000051', 'Internal: budget seems tight');

insert into public.projects (id, customer_id, assigned_to, name, is_portfolio) values
  ('22222222-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000051', 'Carmel kitchen', true),
  ('22222222-0000-0000-0000-000000000002', null, '00000000-0000-0000-0000-000000000052', 'Fishers roof', false);

insert into public.project_updates (project_id, title, visible_to_customer) values
  ('22222222-0000-0000-0000-000000000001', 'Cabinets installed', true),
  ('22222222-0000-0000-0000-000000000001', 'Internal: subcontractor late', false);

insert into public.project_documents (lead_id, bucket, storage_path, file_name, mime_type, size_bytes) values
  ('11111111-0000-0000-0000-000000000001', 'lead-uploads', '11111111-0000-0000-0000-000000000001/a.jpg', 'a.jpg', 'image/jpeg', 100),
  ('11111111-0000-0000-0000-000000000002', 'lead-uploads', '11111111-0000-0000-0000-000000000002/b.jpg', 'b.jpg', 'image/jpeg', 100);
insert into storage.objects (bucket_id, name) values
  ('lead-uploads', '11111111-0000-0000-0000-000000000001/a.jpg'),
  ('lead-uploads', '11111111-0000-0000-0000-000000000002/b.jpg');

insert into public.project_images (project_id, storage_path, alt_text, is_public) values
  ('22222222-0000-0000-0000-000000000001', 'p/1.jpg', 'Finished kitchen', true),
  ('22222222-0000-0000-0000-000000000002', 'p/2.jpg', 'Roof in progress', true);

insert into public.contact_messages (customer_id, name, email, message) values
  ('00000000-0000-0000-0000-0000000000c1', 'Cara', 'cust1@test.local', 'Question about my project'),
  (null, 'Stranger', 's@test.local', 'Anonymous contact form message');

insert into public.testimonials (display_name, body, is_approved, consent_to_publish, is_published) values
  ('Real Customer', 'Approved and published review text', true, true, true),
  ('Pending Person', 'Awaiting approval review text here', false, false, false);

insert into public.services (slug, name, is_active) values ('kitchen-remodeling', 'Kitchen', true), ('hidden-service', 'Hidden', false) on conflict (slug) do nothing;

grant execute on all functions in schema public to authenticated;  -- mirrors Supabase defaults for helper fns

create or replace function pg_temp.expect(cond boolean, label text) returns void language plpgsql as $$
begin
  if not coalesce(cond, false) then raise exception 'FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- Trigger checks (still superuser)
select pg_temp.expect((select count(*) from public.lead_activities where type = 'created') = 3, 'lead_activities created on insert');
select pg_temp.expect((select count(*) from public.profiles) = 5, 'profiles auto-created for every auth user');
select pg_temp.expect((select count(*) from public.staff_profiles) = 3, 'staff_profiles created for staff + admin');
select pg_temp.expect((select inquiry_code ~ '^ESI-[0-9A-F]{8}$' from public.leads limit 1), 'inquiry code format');
select pg_temp.expect((select first_name from public.profiles where id = '00000000-0000-0000-0000-000000000051') = 'Sam', 'full_name split into first_name');

-- Email confirmation links prior anonymous leads to cust2
update auth.users set email_confirmed_at = now() where id = '00000000-0000-0000-0000-0000000000c2';
select pg_temp.expect((select customer_id from public.leads where id = '11111111-0000-0000-0000-000000000002') = '00000000-0000-0000-0000-0000000000c2', 'lead linked on email confirmation');

-- ── Anonymous ────────────────────────────────────────────────
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select pg_temp.expect((select count(*) from public.leads) = 0, 'anon sees no leads');
select pg_temp.expect((select count(*) from public.profiles) = 0, 'anon sees no profiles');
select pg_temp.expect((select count(*) from public.services) > 0 and (select count(*) from public.services where slug = 'hidden-service') = 0, 'anon sees only active services');
select pg_temp.expect((select count(*) from public.testimonials) = 1, 'anon sees only approved+published testimonials');
select pg_temp.expect((select count(*) from public.project_images) = 1, 'anon sees only public images of portfolio projects');
select pg_temp.expect((select count(*) from storage.objects where bucket_id = 'lead-uploads') = 0, 'anon cannot read lead uploads');
do $$ begin
  insert into public.leads (first_name, last_name, email, phone) values ('x','y','x@y.co','3175550000');
  raise exception 'FAILED: anon insert into leads should be denied';
exception when insufficient_privilege then raise notice 'ok - anon cannot insert leads directly';
end $$;
reset role;

-- ── Customer 1 ───────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true);
select pg_temp.expect((select count(*) from public.leads) = 1, 'cust1 sees exactly own lead');
select pg_temp.expect((select count(*) from public.leads where email = 'cust2@test.local') = 0, 'cust1 cannot see cust2 lead');
select pg_temp.expect((select count(*) from public.lead_notes) = 0, 'cust1 cannot see internal lead notes');
select pg_temp.expect((select count(*) from public.projects) = 1, 'cust1 sees own project only');
select pg_temp.expect((select count(*) from public.project_updates) = 1, 'cust1 sees only customer-visible updates');
select pg_temp.expect((select count(*) from public.project_documents) = 1, 'cust1 sees own documents only');
select pg_temp.expect((select count(*) from storage.objects where bucket_id = 'lead-uploads') = 1, 'cust1 reads only own upload object');
select pg_temp.expect((select count(*) from public.profiles) = 1, 'cust1 sees only own profile');
select pg_temp.expect((select count(*) from public.audit_logs) = 0, 'cust1 cannot read audit logs');
select pg_temp.expect((select count(*) from public.contact_messages) = 1, 'cust1 sees only own contact messages');
select pg_temp.expect((select count(*) from public.campaign_attribution) = 0, 'cust1 cannot read attribution');
select pg_temp.expect(not public.is_admin(), 'cust1 is not admin');

update public.profiles set phone = '3175559999' where id = '00000000-0000-0000-0000-0000000000c1';
select pg_temp.expect((select phone from public.profiles where id = '00000000-0000-0000-0000-0000000000c1') = '3175559999', 'cust1 can update own phone');
do $$ begin
  update public.profiles set email = 'hijack@test.local' where id = '00000000-0000-0000-0000-0000000000c1';
  raise exception 'FAILED: customer changed own email in profiles';
exception when insufficient_privilege then raise notice 'ok - customer cannot change profile email';
end $$;
do $$ begin
  insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000c1', 'admin');
  raise exception 'FAILED: customer granted self admin';
exception when insufficient_privilege then raise notice 'ok - customer cannot grant self a role';
end $$;
update public.leads set status = 'approved' where id = '11111111-0000-0000-0000-000000000001';
select pg_temp.expect((select status from public.leads where id = '11111111-0000-0000-0000-000000000001') = 'inquiry_received', 'customer cannot update lead status (no update policy)');
update public.profiles set first_name = 'Evil' where id = '00000000-0000-0000-0000-0000000000c2';
reset role;
select pg_temp.expect((select first_name from public.profiles where id = '00000000-0000-0000-0000-0000000000c2') is distinct from 'Evil', 'customer cannot update another profile');

-- Customer address CRUD scoped to self
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true);
insert into public.customer_addresses (customer_id, street, city, zip) values ('00000000-0000-0000-0000-0000000000c1', '1 Main St', 'Carmel', '46032');
do $$ begin
  insert into public.customer_addresses (customer_id, street, city, zip) values ('00000000-0000-0000-0000-0000000000c2', '2 Main St', 'Carmel', '46032');
  raise exception 'FAILED: customer added address for another user';
exception when insufficient_privilege then raise notice 'ok - customer cannot add address for another user';
end $$;
reset role;

-- ── Staff 1 ──────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000051', true);
select pg_temp.expect((select count(*) from public.leads) = 1, 'staff1 sees only assigned lead');
select pg_temp.expect((select count(*) from public.lead_notes) = 1, 'staff1 sees notes on assigned lead');
select pg_temp.expect((select count(*) from public.projects) = 1, 'staff1 sees only assigned project');
select pg_temp.expect((select count(*) from public.project_updates) = 2, 'staff1 sees all updates on assigned project');
select pg_temp.expect((select count(*) from storage.objects where bucket_id = 'lead-uploads') = 1, 'staff1 reads uploads of assigned lead only');
select pg_temp.expect((select count(*) from public.contact_messages) = 0, 'staff1 cannot read contact messages');
select pg_temp.expect((select count(*) from public.audit_logs) = 0, 'staff1 cannot read audit logs');
select pg_temp.expect((select count(*) from public.profiles where id = '00000000-0000-0000-0000-0000000000c1') = 1, 'staff1 sees profile of assigned customer');
select pg_temp.expect((select count(*) from public.profiles where id = '00000000-0000-0000-0000-0000000000c2') = 0, 'staff1 cannot see unassigned customer');

update public.leads set status = 'under_review', is_qualified = true where id = '11111111-0000-0000-0000-000000000001';
select pg_temp.expect((select status from public.leads where id = '11111111-0000-0000-0000-000000000001') = 'under_review', 'staff1 can update status of assigned lead');
do $$ begin
  update public.leads set assigned_to = '00000000-0000-0000-0000-000000000052' where id = '11111111-0000-0000-0000-000000000001';
  raise exception 'FAILED: staff reassigned a lead';
exception when insufficient_privilege or check_violation then raise notice 'ok - staff cannot reassign leads';
end $$;
do $$ begin
  update public.leads set email = 'changed@test.local' where id = '11111111-0000-0000-0000-000000000001';
  raise exception 'FAILED: staff changed lead email';
exception when insufficient_privilege then raise notice 'ok - staff cannot edit lead contact details';
end $$;
update public.leads set status = 'lost' where id = '11111111-0000-0000-0000-000000000002';
insert into public.lead_notes (lead_id, author_id, body) values ('11111111-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000051', 'Called customer');
do $$ begin
  insert into public.lead_notes (lead_id, author_id, body) values ('11111111-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000051', 'Snooping');
  raise exception 'FAILED: staff wrote note on unassigned lead';
exception when insufficient_privilege then raise notice 'ok - staff cannot note unassigned lead';
end $$;
do $$ begin
  update public.projects set name = 'Renamed' where id = '22222222-0000-0000-0000-000000000001';
  raise exception 'FAILED: staff renamed a project';
exception when insufficient_privilege then raise notice 'ok - staff can only change project progress fields';
end $$;
update public.projects set progress_percent = 40, status = 'in_progress' where id = '22222222-0000-0000-0000-000000000001';
reset role;
select pg_temp.expect((select status from public.leads where id = '11111111-0000-0000-0000-000000000002') = 'inquiry_received', 'staff1 cannot update unassigned lead');
select pg_temp.expect((select progress_percent from public.projects where id = '22222222-0000-0000-0000-000000000001') = 40, 'staff1 updated project progress');
select pg_temp.expect((select count(*) from public.notifications where user_id = '00000000-0000-0000-0000-0000000000c1') = 2, 'customer notified of lead + project status changes');
select pg_temp.expect((select count(*) from public.lead_activities where type = 'status_changed') = 1, 'status change logged to lead_activities');
select pg_temp.expect((select count(*) from public.audit_logs where table_name = 'leads' and action = 'update') >= 1, 'lead updates audited');

-- ── Admin ────────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
select pg_temp.expect((select count(*) from public.leads) = 3, 'admin sees all leads');
select pg_temp.expect((select count(*) from public.audit_logs) > 0, 'admin reads audit logs');
select pg_temp.expect((select count(*) from storage.objects where bucket_id = 'lead-uploads') = 2, 'admin reads all uploads');
update public.leads set assigned_to = '00000000-0000-0000-0000-000000000052' where id = '11111111-0000-0000-0000-000000000003';
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000c2', 'staff');
do $$ begin
  delete from public.audit_logs;
  if (select count(*) from public.audit_logs) = 0 then raise exception 'FAILED: admin deleted audit logs'; end if;
  raise notice 'ok - audit logs are append-only (delete affected 0 rows)';
end $$;
reset role;
select pg_temp.expect((select assigned_to from public.leads where id = '11111111-0000-0000-0000-000000000003') = '00000000-0000-0000-0000-000000000052', 'admin can assign leads');

-- ── Rate limiter ─────────────────────────────────────────────
select pg_temp.expect(public.check_rate_limit('t', 2, 60) and public.check_rate_limit('t', 2, 60) and not public.check_rate_limit('t', 2, 60), 'rate limiter blocks 3rd hit in window');

do $$ begin raise notice 'ALL RLS TESTS PASSED'; end $$;
rollback;
