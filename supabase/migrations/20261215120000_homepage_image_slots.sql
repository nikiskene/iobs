-- Run manually in the Supabase SQL Editor. Safe to run again.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('homepage-images','homepage-images',true,12582912,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do nothing;

drop policy if exists homepage_images_read on storage.objects;
create policy homepage_images_read on storage.objects for select to anon,authenticated using(bucket_id='homepage-images');
drop policy if exists homepage_images_admin_insert on storage.objects;
create policy homepage_images_admin_insert on storage.objects for insert to authenticated with check(bucket_id='homepage-images' and public.app_content_admin());
-- Restrictive guards also protect against unrelated broad storage policies.
drop policy if exists homepage_images_insert_guard on storage.objects;
create policy homepage_images_insert_guard on storage.objects as restrictive for insert to anon,authenticated with check(bucket_id<>'homepage-images' or public.app_content_admin());
drop policy if exists homepage_images_update_guard on storage.objects;
create policy homepage_images_update_guard on storage.objects as restrictive for update to anon,authenticated using(bucket_id<>'homepage-images' or public.app_content_admin()) with check(bucket_id<>'homepage-images' or public.app_content_admin());
drop policy if exists homepage_images_delete_guard on storage.objects;
create policy homepage_images_delete_guard on storage.objects as restrictive for delete to anon,authenticated using(bucket_id<>'homepage-images' or public.app_content_admin());

insert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active)
select 'light_home_image_'||slot,'en','homepage_images',label,label,null,null,null,null,950+ordinality,true
from unnest(array['institute_introduction','institute_approach','institute_invitation','principles','rays','chapters','youros','beau'],
 array['Institute · A different measure','Institute · What makes success beautiful','Institute · An invitation','Five principles','Seven rays','Chapters','YourOS','BEAU']) with ordinality as images(slot,label,ordinality)
on conflict(content_key,locale) do nothing;
-- Admins can add certificate handover photos even while award mode is active.
-- The member upload policies remain unchanged.
drop policy if exists "Admins upload acknowledgement photos" on storage.objects;
create policy "Admins upload acknowledgement photos" on storage.objects for insert to authenticated
with check(bucket_id='acknowledgement-images' and public.app_content_admin() and split_part(name,'/',1)=auth.uid()::text);
commit;

-- Read-only verification: expect one bucket and eight slots.
select id,public,file_size_limit,allowed_mime_types from storage.buckets where id='homepage-images';
select content_key,headline,media_url,is_active from public.award_site_content where section='homepage_images' and locale='en' order by display_order;
