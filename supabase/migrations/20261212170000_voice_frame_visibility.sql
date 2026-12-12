-- Run once after the admin publication-basis migration.
begin;
alter table public.web_voices add column show_frame boolean not null default true;
create function public.set_web_voice_frame(p_id uuid,p_show boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 if p_show is null then raise exception 'Choose whether to show the frame.'; end if;
 update public.web_voices set show_frame=p_show where id=p_id and state<>'withdrawn' and deleted_at is null;
 if not found then raise exception 'Clip not found or withdrawn.'; end if;
end $$;
drop function public.list_public_web_voices();
create function public.list_public_web_voices() returns table(id uuid,speaker_name text,movie_path text,thumbnail_path text,published_at timestamptz,trim_start_seconds numeric,trim_end_seconds numeric,thumbnail_seconds numeric,show_frame boolean) language sql stable security definer set search_path='' as $$
 select v.id,v.speaker_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.movie_name,lower(v.owner_id::text)||'/'||lower(v.id::text)||'/'||v.poster_name,v.reviewed_at,v.trim_start_seconds,coalesce(v.trim_end_seconds,v.duration_seconds),v.thumbnail_seconds,v.show_frame from public.web_voices v where v.state='approved' and v.deleted_at is null and public.web_voice_has_permission(v.id) order by v.reviewed_at desc
$$;
revoke all on function public.set_web_voice_frame(uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_web_voice_frame(uuid,boolean) to authenticated;
revoke all on function public.list_public_web_voices() from public;
grant execute on function public.list_public_web_voices() to anon,authenticated;
notify pgrst,'reload schema';
commit;
