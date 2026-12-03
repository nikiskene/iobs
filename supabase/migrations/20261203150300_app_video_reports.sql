begin;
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
commit;
