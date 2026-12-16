-- Run in the Supabase SQL Editor after Firebase Auth is connected as a third-party provider.
-- Avatars are public. Job/chat images and worker credentials remain private.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('marketplace-public', 'marketplace-public', true, 8388608, array['image/*']),
  ('marketplace-private-media', 'marketplace-private-media', false, 8388608, array['image/*']),
  ('marketplace-private-credentials', 'marketplace-private-credentials', false, 10485760, array['image/*', 'application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Verified Firebase owners upload avatars" on storage.objects;
create policy "Verified Firebase owners upload avatars"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'marketplace-public'
  and (auth.jwt()->>'email_verified') = 'true'
  and (storage.foldername(name))[1] = 'avatars'
  and (storage.foldername(name))[2] = (auth.jwt()->>'sub')
);

drop policy if exists "Verified Firebase owners upload private media" on storage.objects;
create policy "Verified Firebase owners upload private media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'marketplace-private-media'
  and (auth.jwt()->>'email_verified') = 'true'
  and (
    ((storage.foldername(name))[1] = 'jobs' and (storage.foldername(name))[2] = (auth.jwt()->>'sub'))
    or ((storage.foldername(name))[1] = 'chat' and (storage.foldername(name))[3] = (auth.jwt()->>'sub'))
  )
);

drop policy if exists "Verified Firebase owners read private media" on storage.objects;
create policy "Verified Firebase owners read private media"
on storage.objects for select to authenticated
using (
  bucket_id = 'marketplace-private-media'
  and (auth.jwt()->>'email_verified') = 'true'
  and (storage.foldername(name))[1] in ('jobs', 'chat')
);

drop policy if exists "Verified Firebase owners upload credentials" on storage.objects;
create policy "Verified Firebase owners upload credentials"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'marketplace-private-credentials'
  and (auth.jwt()->>'email_verified') = 'true'
  and (storage.foldername(name))[1] = 'credentials'
  and (storage.foldername(name))[2] = (auth.jwt()->>'sub')
);

drop policy if exists "Owners and admin read credentials" on storage.objects;
create policy "Owners and admin read credentials"
on storage.objects for select to authenticated
using (
  bucket_id = 'marketplace-private-credentials'
  and (auth.jwt()->>'email_verified') = 'true'
  and (storage.foldername(name))[1] = 'credentials'
  and (
    (storage.foldername(name))[2] = (auth.jwt()->>'sub')
    or (auth.jwt()->>'email') = 'grandszaheer01@gmail.com'
  )
);
