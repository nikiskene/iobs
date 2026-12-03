begin;
create function public.app_content_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and is_active and role in ('admin','super_admin'))
$$;
revoke all on function public.app_content_admin() from public;
grant execute on function public.app_content_admin() to anon,authenticated,service_role;
-- Existing web identities and the existing signed media release remain canonical.
create table public.app_media_release_versions (
 version text primary key, legal_text text not null, active boolean not null default false
);
create unique index app_one_active_release on public.app_media_release_versions(active) where active;
create table public.app_media_acceptances (
 owner_id uuid not null references public.profiles(id), version text not null references public.app_media_release_versions(version),
 accepted_at timestamptz not null default now(), withdrawn_at timestamptz, primary key(owner_id,version)
);
create table public.app_videos (
 id uuid primary key, owner_id uuid not null references public.profiles(id),
 speaker_name text not null check(length(trim(speaker_name)) between 1 and 120),
 subject_kind text not null check(subject_kind in ('self','guest')),
 kind text not null check(kind in ('definition','experience')),
 ray text not null check(ray in ('me','community','team','company','country','world','beyond')),
 principle text not null check(principle in ('offer','create','influence','assets','outlasts')),
 waiver_id uuid unique references public.media_waivers(id),
 review_state text not null default 'draft' check(review_state in ('draft','queued','scanning','review','approved','blocked')),
 review_summary text, media_sha256 text, permission_withdrawn_at timestamptz,
 created_at timestamptz not null default now(), queued_at timestamptz, reviewed_at timestamptz, published_at timestamptz,
 check(published_at is null or (review_state='approved' and media_sha256 is not null and permission_withdrawn_at is null))
);
create table public.app_video_reviews (
 id uuid primary key default gen_random_uuid(), video_id uuid not null references public.app_videos(id),
 created_at timestamptz not null default now(), reviewer_id uuid references public.profiles(id),
 decision text not null check(decision in ('approved','review','blocked')), policy_version text not null,
 details jsonb not null default '{}'::jsonb, media_sha256 text not null
);
create index app_video_queue on public.app_videos(created_at) where review_state='queued';
alter table public.app_media_release_versions enable row level security;
alter table public.app_media_acceptances enable row level security;
alter table public.app_videos enable row level security;
alter table public.app_video_reviews enable row level security;
revoke all on public.app_media_release_versions,public.app_media_acceptances,public.app_videos,public.app_video_reviews from anon,authenticated;
grant select on public.app_media_release_versions to anon,authenticated;
grant select on public.app_media_acceptances,public.app_videos,public.app_video_reviews to authenticated;
create policy app_release_public on public.app_media_release_versions for select using(active);
create policy app_acceptance_own on public.app_media_acceptances for select to authenticated using(owner_id=auth.uid());
create policy app_video_own_or_admin on public.app_videos for select to authenticated using(owner_id=auth.uid() or public.app_content_admin());
create policy app_review_admin on public.app_video_reviews for select to authenticated using(public.app_content_admin());

create function public.accept_app_media_release(p_version text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.app_media_release_versions where version=p_version and active) then raise exception 'Sign in and read the current media release first.'; end if;
 insert into public.app_media_acceptances(owner_id,version) values(auth.uid(),p_version)
 on conflict(owner_id,version) do update set accepted_at=now(),withdrawn_at=null;
end $$;
create function public.create_app_video(p_id uuid,p_speaker_name text,p_subject_kind text,p_kind text,p_ray text,p_principle text)
returns setof public.app_videos language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and is_active) then raise exception 'An active account is required.'; end if;
 if exists(select 1 from public.app_videos where id=p_id and (owner_id<>auth.uid() or speaker_name<>trim(p_speaker_name) or subject_kind<>p_subject_kind or kind<>p_kind or ray<>p_ray or principle<>p_principle)) then raise exception 'Create a new submission for a different speaker or contribution.'; end if;
 if not exists(select 1 from public.app_videos where id=p_id) and (select count(*) from public.app_videos where owner_id=auth.uid() and created_at>now()-interval '1 day')>=20 then raise exception 'Daily submission limit reached.'; end if;
 insert into public.app_videos(id,owner_id,speaker_name,subject_kind,kind,ray,principle)
 values(p_id,auth.uid(),trim(p_speaker_name),p_subject_kind,p_kind,p_ray,p_principle) on conflict(id) do nothing;
 return query select * from public.app_videos where id=p_id and owner_id=auth.uid();
end $$;
create function public.app_video_has_permission(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.app_videos v where v.id=p_id and v.permission_withdrawn_at is null and
 ((v.subject_kind='self' and exists(select 1 from public.app_media_acceptances a join public.app_media_release_versions l on l.version=a.version and l.active where a.owner_id=v.owner_id and a.withdrawn_at is null))
 or (v.subject_kind='guest' and exists(select 1 from public.media_waivers w join public.app_media_release_versions l on l.version=w.legal_version and l.active where w.id=v.waiver_id and w.full_name=v.speaker_name and w.accepted))))
$$;
create function public.validate_app_video_permission(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and is_active) then raise exception 'An active account is required.'; end if;
 if not exists(select 1 from public.app_videos where id=p_id and owner_id=auth.uid()) then raise exception 'Submission not found.'; end if;
 if not public.app_video_has_permission(p_id) then raise exception 'Record the correct speaker permission before submitting this video.'; end if;
end $$;
-- Called only by the authenticated edge handler after saving a NEW signature.
create function public.record_app_video_waiver(p_video uuid,p_waiver uuid,p_owner uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.app_videos where id=p_video and owner_id=p_owner and subject_kind='guest' and review_state='draft' and waiver_id is null for update;
 if not found then raise exception 'This video cannot receive that signature.'; end if;
 if not exists(select 1 from public.media_waivers w join public.app_videos v on v.id=p_video where w.id=p_waiver and w.full_name=v.speaker_name and w.accepted and w.signed_at>=v.created_at) then raise exception 'A fresh signature from this speaker is required.'; end if;
 update public.app_videos set waiver_id=p_waiver where id=p_video;
end $$;
create function public.queue_app_video(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare prefix text;
begin
 perform public.validate_app_video_permission(p_id);
 select lower(owner_id::text)||'/'||lower(id::text)||'/' into prefix from public.app_videos where id=p_id and owner_id=auth.uid() and review_state='draft' for update;
 if prefix is null then raise exception 'This video has already entered review.'; end if;
 if not exists(select 1 from storage.objects where bucket_id='app-videos' and name=prefix||'movie.mp4') or not exists(select 1 from storage.objects where bucket_id='app-videos' and name=prefix||'thumbnail.jpg') then raise exception 'Finish uploading the movie and thumbnail first.'; end if;
 update public.app_videos set review_state='queued',queued_at=now() where id=p_id;
end $$;
create function public.claim_app_video_review() returns setof public.app_videos language plpgsql security definer set search_path='' as $$
declare next_id uuid;
begin
 -- A crashed worker never becomes an approval. A reviewer can retry or inspect.
 update public.app_videos set review_state='review',review_summary='The scan did not finish. A person must review or retry it.' where review_state='scanning' and queued_at<now()-interval '15 minutes';
 select id into next_id from public.app_videos where review_state='queued' order by queued_at for update skip locked limit 1;
 return query update public.app_videos set review_state='scanning',queued_at=now() where id=next_id returning *;
end $$;
create function public.complete_app_video_review(p_id uuid,p_decision text,p_summary text,p_details jsonb,p_sha256 text,p_policy text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_decision not in ('approved','review','blocked') or p_sha256 !~ '^[a-f0-9]{64}$' then raise exception 'Invalid review.'; end if;
 perform 1 from public.app_videos where id=p_id and review_state='scanning' for update;
 if not found then raise exception 'No active scan for this video.'; end if;
 insert into public.app_video_reviews(video_id,decision,policy_version,details,media_sha256) values(p_id,p_decision,p_policy,p_details,p_sha256);
 update public.app_videos set review_state=p_decision,review_summary=left(p_summary,500),media_sha256=p_sha256,reviewed_at=now() where id=p_id;
end $$;
create function public.review_app_video(p_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare hash text;
begin
 if not public.app_content_admin() or p_decision not in ('approved','blocked') or length(trim(p_reason))<10 then raise exception 'Administrator review and a reason are required.'; end if;
 select media_sha256 into hash from public.app_videos where id=p_id and review_state in ('review','blocked','approved') and media_sha256 is not null for update;
 if hash is null then raise exception 'A completed server scan is required before review.'; end if;
 insert into public.app_video_reviews(video_id,reviewer_id,decision,policy_version,details,media_sha256) values(p_id,auth.uid(),p_decision,'human-2026-12-03',jsonb_build_object('reason',p_reason),hash);
 update public.app_videos set review_state=p_decision,review_summary=left(p_reason,500),reviewed_at=now(),published_at=null where id=p_id;
end $$;
create function public.publish_app_video(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform public.validate_app_video_permission(p_id);
 update public.app_videos set published_at=now() where id=p_id and owner_id=auth.uid() and review_state='approved' and media_sha256 is not null;
 if not found then raise exception 'This video needs a successful content review before publication.'; end if;
end $$;
create function public.withdraw_app_video(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.app_videos set published_at=null,permission_withdrawn_at=now() where id=p_id and (owner_id=auth.uid() or public.app_content_admin());
 if not found then raise exception 'Submission not found.'; end if;
end $$;
create function public.list_public_app_videos() returns table(id uuid,speaker_name text,kind text,ray text,principle text) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,v.kind,v.ray,v.principle from public.app_videos v where v.published_at is not null and v.review_state='approved' and public.app_video_has_permission(v.id) order by v.published_at desc limit 60
$$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('app-videos','app-videos',false,100000000,array['video/mp4','image/jpeg']);
create policy app_video_upload_draft on storage.objects for insert to authenticated with check(
 bucket_id='app-videos' and exists(select 1 from public.app_videos v where v.owner_id=auth.uid() and v.review_state='draft' and name in (lower(v.owner_id::text)||'/'||lower(v.id::text)||'/movie.mp4',lower(v.owner_id::text)||'/'||lower(v.id::text)||'/thumbnail.jpg'))
);
-- No client UPDATE/DELETE policies: a submitted object cannot be swapped.
create policy app_video_read_own on storage.objects for select to authenticated using(bucket_id='app-videos' and ((storage.foldername(name))[1]=lower(auth.uid()::text) or public.app_content_admin()));

revoke all on function public.accept_app_media_release(text),public.create_app_video(uuid,text,text,text,text,text),public.app_video_has_permission(uuid),public.validate_app_video_permission(uuid),public.record_app_video_waiver(uuid,uuid,uuid),public.queue_app_video(uuid),public.claim_app_video_review(),public.complete_app_video_review(uuid,text,text,jsonb,text,text),public.review_app_video(uuid,text,text),public.publish_app_video(uuid),public.withdraw_app_video(uuid),public.list_public_app_videos() from public,anon,authenticated;
grant execute on function public.accept_app_media_release(text),public.create_app_video(uuid,text,text,text,text,text),public.validate_app_video_permission(uuid),public.queue_app_video(uuid),public.publish_app_video(uuid),public.withdraw_app_video(uuid),public.review_app_video(uuid,text,text) to authenticated;
grant execute on function public.record_app_video_waiver(uuid,uuid,uuid),public.claim_app_video_review(),public.complete_app_video_review(uuid,text,text,jsonb,text,text),public.app_video_has_permission(uuid) to service_role;
grant execute on function public.list_public_app_videos() to anon,authenticated;
grant all on public.app_media_release_versions,public.app_media_acceptances,public.app_videos,public.app_video_reviews to service_role;
commit;
