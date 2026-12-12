-- Run once after the previous three Voices migrations.
begin;
alter table public.web_voices drop constraint web_voices_consent_kind_check;
alter table public.web_voices add constraint web_voices_consent_kind_check check(consent_kind in ('self','waiver','admin'));
alter table public.web_voices add column admin_permission_note text,add column admin_permission_by uuid references public.profiles(id),add column admin_permission_at timestamptz;
alter table public.web_voices add constraint web_voice_admin_permission check(consent_kind<>'admin' or (waiver_id is null and admin_permission_by is not null and admin_permission_at is not null and admin_permission_note is not null and length(trim(admin_permission_note)) between 10 and 2000));
alter table public.web_voices drop constraint web_voices_duration_seconds_check;
alter table public.web_voices add constraint web_voices_duration_seconds_check check(duration_seconds>0 and duration_seconds not in ('Infinity'::numeric,'-Infinity'::numeric,'NaN'::numeric) and (consent_kind in ('waiver','admin') or duration_seconds<=60.5));
create function public.set_web_voice_admin_permission(p_id uuid,p_note text) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 if p_note is null or length(trim(p_note)) not between 10 and 2000 then raise exception 'Explain the basis for publication in 10 to 2000 characters.'; end if;
 select * into v from public.web_voices where id=p_id and state<>'withdrawn' and deleted_at is null for update;
 if not found then raise exception 'Clip not found or withdrawn.'; end if;
 if v.state='draft' and v.consent_kind='self' and v.owner_id<>auth.uid() then raise exception 'The contributor must submit their own draft first.'; end if;
 update public.web_voices set consent_kind='admin',waiver_id=null,admin_permission_note=trim(p_note),admin_permission_by=auth.uid(),admin_permission_at=now(),
 state=case when state='draft' then 'draft' else 'pending' end,reviewer_id=null,reviewed_at=null,review_reason=null where id=p_id;
end $$;
create or replace function public.web_voice_has_permission(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where v.id=p_id and (
  (v.consent_kind='self' and v.waiver_id is null and public.web_voice_consent(v.owner_id,v.consent_version))
  or (v.consent_kind='admin' and v.waiver_id is null and v.admin_permission_by is not null and v.admin_permission_at is not null and length(trim(v.admin_permission_note))>=10)
  or (v.consent_kind='waiver' and exists(select 1 from public.media_waivers w where w.id=v.waiver_id and w.accepted
   and w.legal_version=v.consent_version and length(trim(w.legal_text))>0 and length(trim(w.signature_path))>0
   and lower(trim(w.full_name))=lower(trim(v.speaker_name))
   and exists(select 1 from storage.objects o where o.bucket_id='waiver-signatures' and o.name=w.signature_path)))
 ))
$$;
create or replace function public.link_web_voice_waiver(p_id uuid,p_waiver uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; w public.media_waivers;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 select * into v from public.web_voices where id=p_id and state<>'withdrawn' for update;
 if not found then raise exception 'Film not found or withdrawn.'; end if;
 if v.state='draft' and v.consent_kind='self' and v.owner_id<>auth.uid() then raise exception 'The contributor must submit their own draft first.'; end if;
 select * into w from public.media_waivers where id=p_waiver and accepted and length(trim(legal_text))>0 and length(trim(signature_path))>0;
 if not found or not exists(select 1 from storage.objects where bucket_id='waiver-signatures' and name=w.signature_path) then raise exception 'A signed waiver and its signature are required.'; end if;
 if not exists(select 1 from public.app_media_release_versions where version=w.legal_version) then raise exception 'This waiver version is not registered. Review its original release before linking.'; end if;
 update public.web_voices set admin_permission_note=null,admin_permission_by=null,admin_permission_at=null,waiver_id=w.id,consent_kind='waiver',consent_version=w.legal_version,speaker_name=w.full_name,
 state=case when state='draft' then 'draft' else 'pending' end,reviewer_id=null,reviewed_at=null,review_reason=null where id=p_id;
end $$;
create or replace function public.submit_web_voice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 select * into v from public.web_voices where id=p_id and state='draft' and (owner_id=auth.uid() or (consent_kind in ('waiver','admin') and public.app_content_admin())) for update;
 if not found then raise exception 'Private draft not found.'; end if;
 if not public.web_voice_has_permission(v.id) then raise exception 'Record the basis for publication, link a signed waiver or record current speaker permission before submitting.'; end if;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.poster_name) then raise exception 'Finish uploading the film and thumbnail first.'; end if;
 update public.web_voices set state='pending',submitted_at=now() where id=p_id;
end $$;
revoke all on function public.set_web_voice_admin_permission(uuid,text) from public,anon,authenticated;
grant execute on function public.set_web_voice_admin_permission(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
