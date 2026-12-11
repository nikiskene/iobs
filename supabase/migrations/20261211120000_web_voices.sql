begin;
-- Browser contributions have a mandatory human approval gate. Native app
-- recordings and their existing automated review workflow remain unchanged.
create table public.web_voices (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles(id),
 speaker_name text not null check(length(trim(speaker_name)) between 1 and 120),
 movie_name text not null check(movie_name in ('movie.mp4','movie.webm','movie.mov')),
 duration_seconds numeric not null check(duration_seconds>0 and duration_seconds<=60.5),
 consent_version text not null references public.app_media_release_versions(version),
 state text not null default 'draft' check(state in ('draft','pending','approved','rejected','withdrawn')),
 review_reason text, reviewer_id uuid references public.profiles(id),
 created_at timestamptz not null default now(), submitted_at timestamptz, reviewed_at timestamptz,
 check(state<>'approved' or (reviewer_id is not null and reviewed_at is not null))
);
alter table public.web_voices enable row level security;
revoke all on public.web_voices from anon,authenticated;
grant select on public.web_voices to authenticated;
grant all on public.web_voices to service_role;
create policy web_voices_owner_admin on public.web_voices for select to authenticated using(owner_id=auth.uid() or public.app_content_admin());

create function public.web_voice_consent(p_owner uuid,p_version text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.app_media_acceptances a join public.app_media_release_versions v on v.version=a.version and v.active where a.owner_id=p_owner and a.version=p_version and a.withdrawn_at is null)
$$;
revoke all on function public.web_voice_consent(uuid,text) from public;

create function public.create_web_voice(p_id uuid,p_name text,p_movie text,p_duration numeric,p_version text) returns uuid language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and is_active) then raise exception 'Sign in with an active account to submit a film.'; end if;
 if not public.web_voice_consent(auth.uid(),p_version) then raise exception 'Accept the current media release before submitting.'; end if;
 if (select count(*) from public.web_voices where owner_id=auth.uid() and created_at>now()-interval '1 day')>=10 then raise exception 'Daily submission limit reached.'; end if;
 insert into public.web_voices(id,owner_id,speaker_name,movie_name,duration_seconds,consent_version) values(p_id,auth.uid(),trim(p_name),p_movie,p_duration,p_version);
 return p_id;
end $$;
create function public.submit_web_voice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 select * into v from public.web_voices where id=p_id and owner_id=auth.uid() and state='draft' for update;
 if not found then raise exception 'Private draft not found.'; end if;
 if not public.web_voice_consent(v.owner_id,v.consent_version) then raise exception 'Current speaker permission is required.'; end if;
 prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
 if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||'thumbnail.jpg') then raise exception 'Finish uploading the film and thumbnail first.'; end if;
 update public.web_voices set state='pending',submitted_at=now() where id=p_id;
end $$;
create function public.review_web_voice(p_id uuid,p_approve boolean,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare v public.web_voices; prefix text;
begin
 if not public.app_content_admin() or p_approve is null or length(trim(coalesce(p_reason,'')))<10 then raise exception 'Administrator approval and a review note are required.'; end if;
 select * into v from public.web_voices where id=p_id and state in ('pending','approved','rejected') for update;
 if not found then raise exception 'Submitted film not found.'; end if;
 if p_approve then
  if not public.web_voice_consent(v.owner_id,v.consent_version) then raise exception 'Speaker permission is no longer valid.'; end if;
  prefix=lower(v.owner_id::text)||'/'||lower(v.id::text)||'/';
  if not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||v.movie_name) or not exists(select 1 from storage.objects where bucket_id='voice-videos' and name=prefix||'thumbnail.jpg') then raise exception 'Film files are missing.'; end if;
 end if;
 update public.web_voices set state=case when p_approve then 'approved' else 'rejected' end,review_reason=trim(p_reason),reviewer_id=auth.uid(),reviewed_at=now() where id=p_id;
end $$;
create function public.withdraw_web_voice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.web_voices set state='withdrawn' where id=p_id and (owner_id=auth.uid() or public.app_content_admin());
 if not found then raise exception 'Submission not found.'; end if;
end $$;
create function public.list_public_web_voices() returns table(id uuid,speaker_name text,movie_path text,thumbnail_path text,published_at timestamptz) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg',v.reviewed_at from public.web_voices v where v.state='approved' and public.web_voice_consent(v.owner_id,v.consent_version) order by v.reviewed_at desc
$$;
create function public.can_read_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where p_path in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg') and (v.owner_id=auth.uid() or public.app_content_admin() or (v.state='approved' and public.web_voice_consent(v.owner_id,v.consent_version))))
$$;
create function public.can_upload_web_voice(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.web_voices v where v.owner_id=auth.uid() and v.state='draft' and p_path in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg'))
$$;
revoke all on function public.create_web_voice(uuid,text,text,numeric,text),public.submit_web_voice(uuid),public.review_web_voice(uuid,boolean,text),public.withdraw_web_voice(uuid),public.list_public_web_voices(),public.can_read_web_voice(text),public.can_upload_web_voice(text) from public,anon,authenticated;
grant execute on function public.create_web_voice(uuid,text,text,numeric,text),public.submit_web_voice(uuid),public.review_web_voice(uuid,boolean,text),public.withdraw_web_voice(uuid),public.can_upload_web_voice(text) to authenticated;
grant execute on function public.list_public_web_voices(),public.can_read_web_voice(text) to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('voice-videos','voice-videos',false,100000000,array['video/mp4','video/webm','video/quicktime','image/jpeg']);
create policy web_voice_read on storage.objects for select to anon,authenticated using(bucket_id='voice-videos' and public.can_read_web_voice(name));
create policy web_voice_insert on storage.objects for insert to authenticated with check(bucket_id='voice-videos' and public.can_upload_web_voice(name));
-- Restrictive rules also constrain older permissive policies on other buckets.
create policy web_voice_sealed_read on storage.objects as restrictive for select to anon,authenticated using(bucket_id<>'voice-videos' or public.can_read_web_voice(name));
create policy web_voice_sealed_insert on storage.objects as restrictive for insert to anon,authenticated with check(bucket_id<>'voice-videos' or public.can_upload_web_voice(name));
create policy web_voice_no_update on storage.objects as restrictive for update to anon,authenticated using(bucket_id<>'voice-videos') with check(bucket_id<>'voice-videos');
create policy web_voice_no_delete on storage.objects as restrictive for delete to anon,authenticated using(bucket_id<>'voice-videos');
notify pgrst,'reload schema';
commit;
