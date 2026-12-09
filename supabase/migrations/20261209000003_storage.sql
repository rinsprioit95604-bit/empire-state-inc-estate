-- Empire State Inc. — Storage buckets and object policies
-- lead-uploads   private  {lead_id}/{uuid}-{filename}      (estimate form photos & documents)
-- project-files  private  {project_id}/{uuid}-{filename}   (proposals, contracts, progress docs)
-- public-media   public   anything published by admins     (portfolio photos, blog images)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('lead-uploads', 'lead-uploads', false, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']),
  ('project-files', 'project-files', false, 26214400,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf',
          'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('public-media', 'public-media', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;

-- Safe uuid parse of the first folder segment.
create or replace function public.path_uuid(_name text)
returns uuid language plpgsql immutable set search_path = '' as $$
begin
  return (string_to_array(_name, '/'))[1]::uuid;
exception when others then
  return null;
end $$;

-- Admins: full access to all three buckets.
create policy "esi admin all objects" on storage.objects for all to authenticated
  using (bucket_id in ('lead-uploads', 'project-files', 'public-media') and (select public.is_admin()))
  with check (bucket_id in ('lead-uploads', 'project-files', 'public-media') and (select public.is_admin()));

-- Customers: read files of their own leads / projects (only ones flagged visible in project_documents).
create policy "esi customer read lead uploads" on storage.objects for select to authenticated
  using (
    bucket_id = 'lead-uploads'
    and exists (
      select 1 from public.project_documents d
      where d.storage_path = storage.objects.name and d.bucket = 'lead-uploads'
        and d.visible_to_customer and (select public.owns_lead(public.path_uuid(storage.objects.name)))
    )
  );
create policy "esi customer read project files" on storage.objects for select to authenticated
  using (
    bucket_id = 'project-files'
    and exists (
      select 1 from public.project_documents d
      where d.storage_path = storage.objects.name and d.bucket = 'project-files'
        and d.visible_to_customer and (select public.owns_project(public.path_uuid(storage.objects.name)))
    )
  );

-- Staff: read files for assigned leads/projects; upload into assigned projects.
create policy "esi staff read lead uploads" on storage.objects for select to authenticated
  using (bucket_id = 'lead-uploads' and (select public.is_assigned_lead(public.path_uuid(name))));
create policy "esi staff read project files" on storage.objects for select to authenticated
  using (bucket_id = 'project-files' and (select public.is_assigned_project(public.path_uuid(name))));
create policy "esi staff upload project files" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-files' and (select public.is_assigned_project(public.path_uuid(name))));

-- Public media is readable by anyone (bucket is public; this covers API listing too).
create policy "esi public media read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'public-media');
