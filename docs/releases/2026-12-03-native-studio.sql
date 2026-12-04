-- Applied to IOBS on 2026-12-03. Canonical combined release for a fresh environment.
begin;

-- 20261203150000_native_video_studio.sql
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

-- 20261203150100_app_media_release.sql
insert into public.app_media_release_versions(version,legal_text,active) values ('2026-10-23.1','MEDIA RELEASE & CONSENT

Institute of Beautiful Success / Beautiful Success Award

I hereby grant IACY International FZCO, Dubai Airport Free Zone Building 9W, Block C, Office 523, Dubai Airport Freezone, Dubai, United Arab Emirates (“IACY”), operator of the Institute of Beautiful Success, WorldOS and the Beautiful Success Award, permission to record, photograph and/or film me and to use the resulting material as described below.

1. Material covered

This permission applies to material created in connection with my participation in an interview, conversation, event, presentation or other activity related to the Institute of Beautiful Success, WorldOS or the Beautiful Success Award, including:

my name;

professional title and organization, where provided;

photograph and likeness;

video recordings;

audio recordings and voice;

statements, interview responses and quotations;

excerpts, transcripts, captions and edited versions derived from such material.

2. Permission to use

I authorize IACY to reproduce, publish, display, distribute, communicate and otherwise use this material for the purpose of presenting, documenting and promoting:

the Institute of Beautiful Success;

the Beautiful Success Award;

WorldOS;

Beautiful Success interviews, conversations, cases and events;

related educational, editorial, institutional and promotional activities.

This includes publication through, among others:

Institute of Beautiful Success websites;

www.worldos.institute

www.beautifulsuccessaward.com

official Institute of Beautiful Success social-media channels, including Instagram;

IACY / Institute of Beautiful Success presentations and keynote materials;

partner and sponsorship presentations;

brochures, reports and editorial publications;

newsletters and digital communications;

press and media materials;

event screens and event documentation;

future Institute of Beautiful Success or Beautiful Success Award communication channels.

3. Editing

I understand that recordings and statements may be edited for length, clarity, formatting, translation, subtitling or presentation.

IACY may select excerpts from a longer conversation or recording.

Any editing should preserve the reasonable meaning and context of my contribution and must not knowingly misrepresent my views.

4. Attribution

Unless otherwise agreed, IACY may identify me using my:

name and professional title or role, where provided

organization, where provided

IACY may also use an approved photograph or image of me together with my contribution.

5. No obligation to publish

I understand that granting this permission does not require IACY or the Institute of Beautiful Success to publish or use the material.

6. Compensation

Unless otherwise agreed separately in writing, I understand that my participation and this permission are provided without financial compensation, royalties or other payment.

I waive any claim to payment arising solely from the authorized use of the material described in this release.

7. Intellectual property

I retain ownership of any intellectual property that I independently owned before participating.

I grant IACY a non-exclusive, worldwide, royalty-free licence to use my recorded contribution and the material described in this release for the purposes stated above.

IACY owns the recording, editing, design, production and compilation created by or for IACY, subject to any underlying rights belonging to me or third parties.

8. Geographic scope

I understand that websites, social-media platforms and digital media are accessible internationally.

I therefore consent to the material being published and made accessible worldwide.

9. Duration

This permission is granted without a predetermined expiry date unless otherwise agreed in writing.

I understand that I may contact IACY regarding future use of my personal data or request that consent-based future processing be stopped where applicable. Any withdrawal will apply prospectively and will not affect uses that were lawfully made before IACY received the withdrawal request.

I also understand that material already incorporated into completed publications, event recordings, archived materials, third-party press coverage or previously distributed physical materials may not always be capable of being completely recalled.

10. Privacy and personal data

I understand that the material described above may constitute personal data. I consent to IACY collecting, storing and processing this material for the purposes described in this release and to its publication through the channels described above. IACY will process the material in accordance with applicable data-protection requirements.

Requests concerning my personal data or this consent may be directed to:

IACY International FZCO, Dubai Airport Free Zone Building 9W Block C, Office 523, Dubai Airport Freezone, Dubai, United Arab Emirates

Website: www.iacy.com — Managing Director: Nikolaus Skene — Email: help@iobs.cc

11. Confirmation

By signing below, I confirm that:

I am at least 18 years old;

I understand the nature and intended use of the material;

I voluntarily grant the permissions described above;

I have authority to give this consent in relation to my own participation.',true);

-- 20261203150200_app_review_failures.sql
create function public.fail_app_video_review(p_id uuid,p_summary text) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.app_videos set review_state='review',review_summary=left(p_summary,500),media_sha256=null,reviewed_at=null where id=p_id and review_state='scanning';
end $$;
create function public.retry_app_video_review(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access required.'; end if;
 update public.app_videos set review_state='queued',queued_at=now(),media_sha256=null,published_at=null where id=p_id and review_state in ('review','blocked');
 if not found then raise exception 'This video cannot be retried now.'; end if;
end $$;
revoke all on function public.fail_app_video_review(uuid,text),public.retry_app_video_review(uuid) from public,anon,authenticated;
grant execute on function public.fail_app_video_review(uuid,text) to service_role;
grant execute on function public.retry_app_video_review(uuid) to authenticated;

-- 20261203150300_app_video_reports.sql
create table public.app_video_reports (
 id uuid primary key default gen_random_uuid(), video_id uuid not null references public.app_videos(id),
 reporter_id uuid not null references public.profiles(id), reason text not null check(length(trim(reason)) between 10 and 2000),
 created_at timestamptz not null default now()
);
create table public.app_video_blocks (
 owner_id uuid not null references public.profiles(id), blocked_owner_id uuid not null references public.profiles(id),
 created_at timestamptz not null default now(), primary key(owner_id,blocked_owner_id),check(owner_id<>blocked_owner_id)
);
alter table public.app_video_reports enable row level security;
alter table public.app_video_blocks enable row level security;
revoke all on public.app_video_reports,public.app_video_blocks from anon,authenticated;
grant select on public.app_video_reports,public.app_video_blocks to authenticated;
grant all on public.app_video_reports,public.app_video_blocks to service_role;
create policy app_reports_own_or_admin on public.app_video_reports for select to authenticated using(reporter_id=auth.uid() or public.app_content_admin());
create policy app_blocks_own on public.app_video_blocks for select to authenticated using(owner_id=auth.uid());
create function public.report_app_video(p_id uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.app_videos where id=p_id and published_at is not null) then raise exception 'Sign in to report a published video.'; end if;
 if (select count(*) from public.app_video_reports where reporter_id=auth.uid() and created_at>now()-interval '1 day')>=20 then raise exception 'Daily report limit reached.'; end if;
 insert into public.app_video_reports(video_id,reporter_id,reason) values(p_id,auth.uid(),trim(p_reason));
end $$;
create function public.block_app_video_contributor(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare contributor uuid;
begin
 select owner_id into contributor from public.app_videos where id=p_id and published_at is not null;
 if auth.uid() is null or contributor is null then raise exception 'Sign in to hide this contributor.'; end if;
 insert into public.app_video_blocks(owner_id,blocked_owner_id) values(auth.uid(),contributor) on conflict do nothing;
end $$;
create function public.clear_app_video_blocks() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in first.'; end if;
 delete from public.app_video_blocks where owner_id=auth.uid();
end $$;
create or replace function public.list_public_app_videos() returns table(id uuid,speaker_name text,kind text,ray text,principle text) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,v.kind,v.ray,v.principle from public.app_videos v where v.published_at is not null and v.review_state='approved' and public.app_video_has_permission(v.id)
 and not exists(select 1 from public.app_video_blocks b where b.owner_id=auth.uid() and b.blocked_owner_id=v.owner_id)
 order by v.published_at desc limit 60
$$;
revoke all on function public.report_app_video(uuid,text),public.block_app_video_contributor(uuid),public.clear_app_video_blocks() from public,anon,authenticated;
grant execute on function public.report_app_video(uuid,text),public.block_app_video_contributor(uuid),public.clear_app_video_blocks() to authenticated;

-- 20261203150400_app_storage_immutability.sql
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

-- 20261203151000_festival_foundation.sql
-- Preview identity only. Exact dates and registration are deliberately unset.
create table public.festival_editions (
 id uuid primary key default gen_random_uuid(), slug text not null unique,
 title text not null, month_label text not null, venue text not null,
 event_id uuid references public.events(id),
 preview_visible boolean not null default false, program_published boolean not null default false
);
create table public.festival_program_days (
 id uuid primary key default gen_random_uuid(), festival_id uuid not null references public.festival_editions(id),
 day_number integer not null check(day_number between 1 and 3), local_date date, unique(festival_id,day_number), unique(festival_id,id)
);
create table public.festival_speakers (
 id uuid primary key default gen_random_uuid(), festival_id uuid not null references public.festival_editions(id),
 name text not null, bio text not null default '', photo_url text, published boolean not null default false,
 unique(festival_id,id)
);
create table public.festival_sessions (
 id uuid primary key default gen_random_uuid(), festival_id uuid not null references public.festival_editions(id),
 day_id uuid not null, title text not null, description text not null default '',
 starts_at timestamptz, ends_at timestamptz, room text, track text, published boolean not null default false,
 unique(festival_id,id), foreign key(festival_id,day_id) references public.festival_program_days(festival_id,id), check(ends_at is null or starts_at is null or ends_at>starts_at)
);
-- Composite keys prevent linking speakers/participants across festival editions.
create table public.festival_session_speakers (
 festival_id uuid not null, session_id uuid not null, speaker_id uuid not null,
 primary key(session_id,speaker_id),
 foreign key(festival_id,session_id) references public.festival_sessions(festival_id,id),
 foreign key(festival_id,speaker_id) references public.festival_speakers(festival_id,id)
);
create table public.festival_attendees (
 festival_id uuid not null references public.festival_editions(id), profile_id uuid not null references public.profiles(id),
 registration_status text not null default 'pending' check(registration_status in ('pending','confirmed','cancelled')),
 directory_opt_in boolean not null default false, display_name text, bio text, interests text[] not null default '{}',
 offer text, create_interest text, primary key(festival_id,profile_id)
);
create table public.festival_saved_sessions (
 festival_id uuid not null, session_id uuid not null, profile_id uuid not null,
 primary key(session_id,profile_id),
 foreign key(festival_id,session_id) references public.festival_sessions(festival_id,id),
 foreign key(festival_id,profile_id) references public.festival_attendees(festival_id,profile_id)
);
create table public.festival_connections (
 id uuid primary key default gen_random_uuid(), festival_id uuid not null,
 requester_id uuid not null, recipient_id uuid not null,
 status text not null default 'pending' check(status in ('pending','accepted','declined','blocked')),
 created_at timestamptz not null default now(), check(requester_id<>recipient_id), unique(festival_id,requester_id,recipient_id),
 foreign key(festival_id,requester_id) references public.festival_attendees(festival_id,profile_id),
 foreign key(festival_id,recipient_id) references public.festival_attendees(festival_id,profile_id)
);
create table public.festival_announcements (
 id uuid primary key default gen_random_uuid(), festival_id uuid not null references public.festival_editions(id),
 title text not null, body text not null, published boolean not null default false, created_at timestamptz not null default now()
);
alter table public.festival_editions enable row level security;
alter table public.festival_program_days enable row level security;
alter table public.festival_speakers enable row level security;
alter table public.festival_sessions enable row level security;
alter table public.festival_session_speakers enable row level security;
alter table public.festival_attendees enable row level security;
alter table public.festival_saved_sessions enable row level security;
alter table public.festival_connections enable row level security;
alter table public.festival_announcements enable row level security;
revoke all on public.festival_editions,public.festival_program_days,public.festival_speakers,public.festival_sessions,public.festival_session_speakers,public.festival_attendees,public.festival_saved_sessions,public.festival_connections,public.festival_announcements from anon,authenticated;
grant select on public.festival_editions,public.festival_program_days,public.festival_speakers,public.festival_sessions,public.festival_session_speakers,public.festival_announcements to anon,authenticated;
grant select on public.festival_attendees,public.festival_saved_sessions,public.festival_connections to authenticated;
create policy festival_preview on public.festival_editions for select using(preview_visible or public.app_content_admin());
create policy festival_days on public.festival_program_days for select using(exists(select 1 from public.festival_editions f where f.id=festival_id and f.program_published) or public.app_content_admin());
create policy festival_speakers on public.festival_speakers for select using((published and exists(select 1 from public.festival_editions f where f.id=festival_id and f.program_published)) or public.app_content_admin());
create policy festival_sessions on public.festival_sessions for select using((published and exists(select 1 from public.festival_editions f where f.id=festival_id and f.program_published)) or public.app_content_admin());
create policy festival_session_speakers on public.festival_session_speakers for select using(exists(select 1 from public.festival_sessions s where s.id=session_id) and exists(select 1 from public.festival_speakers s where s.id=speaker_id));
-- Profiles and contact details are never exposed as a public festival directory.
create policy festival_attendee_own on public.festival_attendees for select to authenticated using(profile_id=auth.uid() or public.app_content_admin());
create policy festival_agenda_own on public.festival_saved_sessions for select to authenticated using(profile_id=auth.uid() or public.app_content_admin());
create policy festival_connections_own on public.festival_connections for select to authenticated using(auth.uid() in (requester_id,recipient_id) or public.app_content_admin());
create policy festival_announcements on public.festival_announcements for select using(published and exists(select 1 from public.festival_editions f where f.id=festival_id and f.program_published));
grant all on public.festival_editions,public.festival_program_days,public.festival_speakers,public.festival_sessions,public.festival_session_speakers,public.festival_attendees,public.festival_saved_sessions,public.festival_connections,public.festival_announcements to service_role;
insert into public.festival_editions(slug,title,month_label,venue,preview_visible) values('dubai-2027','Beautiful Success Festival','September 2027','WTC Dubai',true);
insert into public.festival_program_days(festival_id,day_number) select id,n from public.festival_editions cross join generate_series(1,3) n where slug='dubai-2027';
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203150000','native_video_studio',array['Applied with tested native video studio release']);
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203150100','app_media_release',array['Applied with tested native video studio release']);
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203150200','app_review_failures',array['Applied with tested native video studio release']);
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203150300','app_video_reports',array['Applied with tested native video studio release']);
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203150400','app_storage_immutability',array['Applied with tested native video studio release']);
insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261203151000','festival_foundation',array['Applied with tested native video studio release']);
commit;
select 'IOBS app backend ready' as status, (select count(*) from public.festival_program_days) as prepared_days;
