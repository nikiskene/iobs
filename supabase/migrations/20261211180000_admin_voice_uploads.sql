begin;
alter table public.web_voices add column consent_kind text not null default 'self' check(consent_kind in ('self','waiver'));
alter table public.web_voices add column waiver_id uuid references public.media_waivers(id);
alter table public.web_voices drop constraint web_voices_duration_seconds_check;
alter table public.web_voices add constraint web_voices_duration_seconds_check check(duration_seconds>0 and duration_seconds not in ('Infinity'::numeric,'-Infinity'::numeric,'NaN'::numeric) and (consent_kind='waiver' or duration_seconds<=60.5));
create index web_voices_waiver on public.web_voices(waiver_id) where waiver_id is not null;

create function public.web_voice_has_permission(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where v.id=p_id and (
  (v.consent_kind='self' and v.waiver_id is null and public.web_voice_consent(v.owner_id,v.consent_version))
  or (v.consent_kind='waiver' and exists(select 1 from public.media_waivers w where w.id=v.waiver_id and w.accepted
   and w.legal_version=v.consent_version and length(trim(w.legal_text))>0 and length(trim(w.signature_path))>0
   and lower(trim(w.full_name))=lower(trim(v.speaker_name))
   and exists(select 1 from storage.objects o where o.bucket_id='waiver-signatures' and o.name=w.signature_path)))
 ))
$$;
revoke all on function public.web_voice_has_permission(uuid) from public;

create function public.search_voice_waivers(p_query text default '') returns table(id uuid,full_name text,email text,signed_at timestamptz,legal_version text) language plpgsql stable security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 return query select w.id,w.full_name,w.email,w.signed_at,w.legal_version from public.media_waivers w
 where w.accepted and length(trim(w.signature_path))>0 and length(trim(w.legal_text))>0
 and exists(select 1 from storage.objects o where o.bucket_id='waiver-signatures' and o.name=w.signature_path)
 and (trim(coalesce(p_query,''))='' or w.full_name ilike '%'||left(trim(p_query),120)||'%' or w.email ilike '%'||left(trim(p_query),120)||'%')
 order by w.signed_at desc,w.id limit 25;
end $$;
create function public.get_voice_waiver(p_id uuid) returns table(id uuid,full_name text,email text,signed_at timestamptz,legal_version text,legal_text text,signature_path text) language plpgsql stable security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 return query select w.id,w.full_name,w.email,w.signed_at,w.legal_version,w.legal_text,w.signature_path from public.media_waivers w where w.id=p_id;
end $$;
-- Admin uploads are drafts until permission is linked and the uploaded files
-- are explicitly submitted for review. No self-recording consent is fabricated.
create function public.create_admin_web_voice(p_id uuid,p_name text,p_movie text,p_duration numeric) returns uuid language plpgsql security definer set search_path='' as $$
declare version text;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 select l.version into version from public.app_media_release_versions l where l.active;
 if version is null then raise exception 'No media release is configured.'; end if;
 insert into public.web_voices(id,owner_id,speaker_name,movie_name,duration_seconds,consent_version,consent_kind)
 values(p_id,auth.uid(),trim(p_name),p_movie,p_duration,version,'waiver');
 return p_id;
end $$;
create function public.link_web_voice_waiver(p_id uuid,p_waiver uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; w public.media_waivers;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 select * into v from public.web_voices where id=p_id and state<>'withdrawn' for update;
 if not found then raise exception 'Film not found or withdrawn.'; end if;
 if v.state='draft' and v.consent_kind='self' and v.owner_id<>auth.uid() then raise exception 'The contributor must submit their own draft first.'; end if;
 select * into w from public.media_waivers where id=p_waiver and accepted and length(trim(legal_text))>0 and length(trim(signature_path))>0;
 if not found or not exists(select 1 from storage.objects where bucket_id='waiver-signatures' and name=w.signature_path) then raise exception 'A signed waiver and its signature are required.'; end if;
 if not exists(select 1 from public.app_media_release_versions where version=w.legal_version) then raise exception 'This waiver version is not registered. Review its original release before linking.'; end if;
 update public.web_voices set waiver_id=w.id,consent_kind='waiver',consent_version=w.legal_version,speaker_name=w.full_name,
 state=case when state='draft' then 'draft' else 'pending' end,reviewer_id=null,reviewed_at=null,review_reason=null where id=p_id;
end $$;
create or replace function public.submit_web_voice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 select * into v from public.web_voices where id=p_id and state='draft' and (owner_id=auth.uid() or (consent_kind='waiver' and public.app_content_admin())) for update;
 if not found then raise exception 'Private draft not found.'; end if;
 if not public.web_voice_has_permission(v.id) then raise exception 'Link the speaker’s signed waiver or record their current permission before submitting.'; end if;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||'thumbnail.jpg') then raise exception 'Finish uploading the film and thumbnail first.'; end if;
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
  if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||'thumbnail.jpg') then raise exception 'Film files are missing.'; end if;
 end if;
 update public.web_voices set state=case when p_approve then 'approved' else 'rejected' end,review_reason=trim(p_reason),reviewer_id=auth.uid(),reviewed_at=now() where id=p_id;
end $$;
create or replace function public.list_public_web_voices() returns table(id uuid,speaker_name text,movie_path text,thumbnail_path text,published_at timestamptz) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg',v.reviewed_at from public.web_voices v where v.state='approved' and public.web_voice_has_permission(v.id) order by v.reviewed_at desc
$$;
create or replace function public.can_read_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where p_path in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg') and (v.owner_id=auth.uid() or public.app_content_admin() or (v.state='approved' and public.web_voice_has_permission(v.id))))
$$;
revoke all on function public.create_admin_web_voice(uuid,text,text,numeric),public.search_voice_waivers(text),public.get_voice_waiver(uuid),public.link_web_voice_waiver(uuid,uuid) from public,anon,authenticated;
grant execute on function public.create_admin_web_voice(uuid,text,text,numeric),public.search_voice_waivers(text),public.get_voice_waiver(uuid),public.link_web_voice_waiver(uuid,uuid) to authenticated;
create policy voice_admin_waiver_signatures on storage.objects for select to authenticated using(bucket_id='waiver-signatures' and public.app_content_admin());
-- A signed waiver can cover multiple clips; it is linked, never consumed,
-- overwritten or presented as a newly signed release.
notify pgrst,'reload schema';
commit;
