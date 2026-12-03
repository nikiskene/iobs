begin;
-- Restrictive policies also constrain any older permissive storage policy.
-- Other buckets retain their existing behaviour. Service-role processing is unchanged.
create policy app_video_sealed_read on storage.objects as restrictive for select to anon,authenticated
using(bucket_id<>'app-videos' or ((storage.foldername(name))[1]=lower(auth.uid()::text) or public.app_content_admin()));
create policy app_video_sealed_insert on storage.objects as restrictive for insert to anon,authenticated
with check(bucket_id<>'app-videos' or exists(select 1 from public.app_videos v where v.owner_id=auth.uid() and v.review_state='draft' and name in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/movie.mp4',lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg')));
create policy app_video_no_client_update on storage.objects as restrictive for update to anon,authenticated
using(bucket_id<>'app-videos') with check(bucket_id<>'app-videos');
create policy app_video_no_client_delete on storage.objects as restrictive for delete to anon,authenticated
using(bucket_id<>'app-videos');
commit;
