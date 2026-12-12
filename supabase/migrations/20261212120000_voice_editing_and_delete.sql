-- Run once in Supabase SQL Editor. Existing clips keep full-length playback.
begin;
alter table public.web_voices
 add column trim_start_seconds numeric not null default 0,
 add column trim_end_seconds numeric,
 add column thumbnail_seconds numeric not null default 0,
 add column poster_name text not null default 'thumbnail.jpg',
 add column deleted_at timestamptz,
 add constraint web_voice_edit_range check (
 trim_start_seconds>=0 and trim_start_seconds<coalesce(trim_end_seconds,duration_seconds)
 and coalesce(trim_end_seconds,duration_seconds)<=duration_seconds
 and thumbnail_seconds>=trim_start_seconds and thumbnail_seconds<coalesce(trim_end_seconds,duration_seconds)
 and trim_start_seconds not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric)
 and coalesce(trim_end_seconds,duration_seconds) not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric)
 and thumbnail_seconds not in ('NaN'::numeric,'Infinity'::numeric,'-Infinity'::numeric)),
 add constraint web_voice_poster_name check(poster_name='thumbnail.jpg' or poster_name ~ '^poster-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$');

create function public.edit_web_voice(p_id uuid,p_start numeric,p_end numeric,p_thumbnail numeric,p_poster text) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 select * into v from public.web_voices where id=p_id and state<>'withdrawn' and deleted_at is null and ((owner_id=auth.uid() and state='draft') or public.app_content_admin()) for update;
 if not found then raise exception 'Editable clip not found.'; end if;
 if p_start is null or p_end is null or p_thumbnail is null or p_poster is null then raise exception 'Choose a start, end and thumbnail.'; end if;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||p_poster) then raise exception 'Upload the chosen thumbnail first.'; end if;
 update public.web_voices set trim_start_seconds=p_start,trim_end_seconds=p_end,thumbnail_seconds=p_thumbnail,poster_name=p_poster,
 state=case when state='draft' then 'draft' else 'pending' end,reviewer_id=null,reviewed_at=null,review_reason=null where id=p_id;
end $$;
-- Two stages: hide immediately, then remove objects through the Storage API.
-- Retain a withdrawn audit record; an interrupted file deletion can be retried.
create function public.delete_web_voice(p_id uuid) returns table(path text) language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 select * into v from public.web_voices where id=p_id for update;
 if not found then raise exception 'Clip not found.'; end if;
 update public.web_voices set state='withdrawn',deleted_at=coalesce(deleted_at,now()),reviewer_id=null,reviewed_at=null,review_reason='Deleted by administrator' where id=p_id;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 return query select o.name from storage.objects o where o.bucket_id='voice-videos' and left(o.name,length(prefix))=prefix;
end $$;
create or replace function public.can_upload_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where v.deleted_at is null and v.state<>'withdrawn' and (
 (v.owner_id=auth.uid() and v.state='draft' and p_path in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg'))
 or ((public.app_content_admin() or (v.owner_id=auth.uid() and v.state='draft'))
 and left(p_path,length(lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'))=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'
 and substring(p_path from '[^/]+$') ~ '^poster-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$')))
$$;
create function public.can_delete_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select public.app_content_admin() and exists(select 1 from public.web_voices v where v.deleted_at is not null
 and left(p_path,length(lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'))=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/')
$$;
drop policy web_voice_no_delete on storage.objects;
create policy web_voice_sealed_delete on storage.objects as restrictive for delete to anon,authenticated using(bucket_id<>'voice-videos' or public.can_delete_web_voice(name));
create policy web_voice_admin_delete on storage.objects for delete to authenticated using(bucket_id='voice-videos' and public.can_delete_web_voice(name));
create or replace function public.submit_web_voice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 select * into v from public.web_voices where id=p_id and state='draft' and (owner_id=auth.uid() or (consent_kind='waiver' and public.app_content_admin())) for update;
 if not found then raise exception 'Private draft not found.'; end if;
 if not public.web_voice_has_permission(v.id) then raise exception 'Link the speaker’s signed waiver or record their current permission before submitting.'; end if;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.poster_name) then raise exception 'Finish uploading the film and thumbnail first.'; end if;
 update public.web_voices set state='pending',submitted_at=now() where id=p_id;
end $$;
create or replace function public.review_web_voice(p_id uuid,p_approve boolean,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 if not public.app_content_admin() or p_approve is null or length(trim(coalesce(p_reason,'')))<10 then raise exception 'Administrator approval and a review note are required.'; end if;
 select * into v from public.web_voices where id=p_id and state in ('pending','approved','rejected') for update;
 if not found then raise exception 'Submitted film not found.'; end if;
 if p_approve then
  if not public.web_voice_has_permission(v.id) then raise exception 'Speaker permission is no longer valid.'; end if;
  prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
  if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.poster_name) then raise exception 'Film files are missing.'; end if;
 end if;
 update public.web_voices set state=case when p_approve then 'approved' else 'rejected' end,review_reason=trim(p_reason),reviewer_id=auth.uid(),reviewed_at=now() where id=p_id;
end $$;
drop function public.list_public_web_voices();
create function public.list_public_web_voices() returns table(id uuid,speaker_name text,movie_path text,thumbnail_path text,published_at timestamptz,trim_start_seconds numeric,trim_end_seconds numeric,thumbnail_seconds numeric) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.poster_name,v.reviewed_at,v.trim_start_seconds,coalesce(v.trim_end_seconds,v.duration_seconds),v.thumbnail_seconds from public.web_voices v where v.state='approved' and v.deleted_at is null and public.web_voice_has_permission(v.id) order by v.reviewed_at desc
$$;
create or replace function public.can_read_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where
 ((v.owner_id=auth.uid() or public.app_content_admin()) and left(p_path,length(lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'))=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/')
 or (v.deleted_at is null and v.state='approved' and public.web_voice_has_permission(v.id) and p_path in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.poster_name)))
$$;
revoke all on function public.edit_web_voice(uuid,numeric,numeric,numeric,text),public.delete_web_voice(uuid),public.can_delete_web_voice(text) from public,anon,authenticated;
grant execute on function public.edit_web_voice(uuid,numeric,numeric,numeric,text),public.delete_web_voice(uuid),public.can_delete_web_voice(text) to authenticated;
revoke all on function public.list_public_web_voices() from public;
grant execute on function public.list_public_web_voices() to anon,authenticated;
notify pgrst,'reload schema';
commit;
