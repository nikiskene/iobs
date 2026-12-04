begin;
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
commit;
