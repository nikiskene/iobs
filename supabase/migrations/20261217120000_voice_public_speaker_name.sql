-- Preserve the entered public speaker name independently of the signed release.
begin;
create or replace function public.web_voice_has_permission(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where v.id=p_id and (
  (v.consent_kind='self' and v.waiver_id is null and public.web_voice_consent(v.owner_id,v.consent_version))
  or (v.consent_kind='admin' and v.waiver_id is null and v.admin_permission_by is not null and v.admin_permission_at is not null and length(trim(v.admin_permission_note))>=10)
  or (v.consent_kind='waiver' and exists(select 1 from public.media_waivers w where w.id=v.waiver_id and w.accepted
   and w.legal_version=v.consent_version and length(trim(w.legal_text))>0 and length(trim(w.signature_path))>0
   and exists(select 1 from storage.objects o where o.bucket_id='waiver-signatures' and o.name=w.signature_path)))
 ))
$$;
create or replace function public.link_web_voice_waiver(p_id uuid,p_waiver uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; w public.media_waivers;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 select * into v from public.web_voices where id=p_id and state<>'withdrawn' and deleted_at is null for update;
 if not found then raise exception 'Film not found or withdrawn.'; end if;
 if v.state='draft' and v.consent_kind='self' and v.owner_id<>auth.uid() then raise exception 'The contributor must submit their own draft first.'; end if;
 select * into w from public.media_waivers where id=p_waiver and accepted and length(trim(legal_text))>0 and length(trim(signature_path))>0;
 if not found or not exists(select 1 from storage.objects where bucket_id='waiver-signatures' and name=w.signature_path) then raise exception 'A signed waiver and its signature are required.'; end if;
 if not exists(select 1 from public.app_media_release_versions where version=w.legal_version) then raise exception 'This waiver version is not registered. Review its original release before linking.'; end if;
 update public.web_voices set admin_permission_note=null,admin_permission_by=null,admin_permission_at=null,waiver_id=w.id,consent_kind='waiver',consent_version=w.legal_version,
 state=case when state='draft' then 'draft' else 'pending' end,reviewer_id=null,reviewed_at=null,review_reason=null where id=p_id;
end $$;
create or replace function public.set_web_voice_name(p_id uuid,p_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 if p_name is null or length(trim(p_name)) not between 1 and 120 then raise exception 'Enter a speaker name of 1 to 120 characters.'; end if;
 update public.web_voices set speaker_name=trim(p_name) where id=p_id and state<>'withdrawn' and deleted_at is null;
 if not found then raise exception 'Clip not found or withdrawn.'; end if;
end $$;
revoke all on function public.set_web_voice_name(uuid,text) from public,anon,authenticated;
grant execute on function public.set_web_voice_name(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
