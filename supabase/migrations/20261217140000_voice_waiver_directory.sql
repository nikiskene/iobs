begin;
-- Retain the name captured at signing when administrators correct a typo.
alter table public.media_waivers add column original_full_name text;
update public.media_waivers set original_full_name=full_name;
alter table public.media_waivers alter column original_full_name set not null;
-- New submissions still capture their submitted name, without client changes.
create function public.capture_waiver_original_name() returns trigger language plpgsql set search_path='' as $$
begin
 new.original_full_name=new.full_name;
 return new;
end $$;
create trigger capture_waiver_original_name before insert on public.media_waivers for each row execute function public.capture_waiver_original_name();
create table public.media_waiver_name_changes(
 id uuid primary key default gen_random_uuid(),
 waiver_id uuid not null references public.media_waivers(id),
 previous_name text not null,
 corrected_name text not null,
 changed_by uuid not null references public.profiles(id),
 changed_at timestamptz not null default now()
);
alter table public.media_waiver_name_changes enable row level security;
revoke all on public.media_waiver_name_changes from public,anon,authenticated;
create function public.list_admin_voice_waivers(p_query text default '',p_page integer default 0)
returns table(id uuid,full_name text,original_full_name text,email text,signed_at timestamptz,legal_version text)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 return query select w.id,w.full_name,w.original_full_name,w.email,w.signed_at,w.legal_version
 from public.media_waivers w where w.accepted
 and (trim(coalesce(p_query,''))='' or w.full_name ilike '%'||left(trim(p_query),120)||'%' or w.email ilike '%'||left(trim(p_query),120)||'%' or w.original_full_name ilike '%'||left(trim(p_query),120)||'%')
 order by w.signed_at desc,w.id limit 50 offset greatest(coalesce(p_page,0),0)::bigint*50;
end $$;
create function public.correct_voice_waiver_name(p_id uuid,p_name text) returns void language plpgsql security definer set search_path='' as $$
declare previous text;
begin
 if not public.app_content_admin() then raise exception 'Administrator access is required.'; end if;
 if p_name is null or length(trim(p_name)) not between 1 and 120 then raise exception 'Enter a name of 1 to 120 characters.'; end if;
 select full_name into previous from public.media_waivers where id=p_id for update;
 if not found then raise exception 'Waiver not found.'; end if;
 if previous=trim(p_name) then return; end if;
 insert into public.media_waiver_name_changes(waiver_id,previous_name,corrected_name,changed_by) values(p_id,previous,trim(p_name),auth.uid());
 update public.media_waivers set full_name=trim(p_name) where id=p_id;
end $$;
revoke all on function public.list_admin_voice_waivers(text,integer),public.correct_voice_waiver_name(uuid,text) from public,anon,authenticated;
grant execute on function public.list_admin_voice_waivers(text,integer),public.correct_voice_waiver_name(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
