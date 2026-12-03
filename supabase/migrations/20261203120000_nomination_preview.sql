begin;
-- Additive, backwards-compatible: old clients keep their existing RPCs.
alter table public.acknowledgement_nominations add column preview text not null default '' check (char_length(preview) <= 240);
alter table public.contact_messages add column nomination_preview text not null default '' check (char_length(nomination_preview) <= 240);

create function public.submit_acknowledgement_preview(
 p_company_name text,p_website text,p_image_url text,p_description text,p_ray text,p_principles jsonb,p_name text,p_email text,p_preview text
) returns uuid language plpgsql security definer set search_path=public as $$
declare nid uuid;
begin
 if char_length(coalesce(p_preview,'')) > 240 then raise exception 'Preview must be 240 characters or fewer.'; end if;
 nid := public.submit_acknowledgement(p_company_name,p_website,p_image_url,p_description,p_ray,p_principles,p_name,p_email);
 update public.acknowledgement_nominations set preview=trim(coalesce(p_preview,'')) where id=nid;
 return nid;
end $$;
revoke all on function public.submit_acknowledgement_preview(text,text,text,text,text,jsonb,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_acknowledgement_preview(text,text,text,text,text,jsonb,text,text,text) to authenticated;

create function public.update_my_acknowledgement_preview(
 p_id uuid,p_company_name text,p_website text,p_image_url text,p_description text,p_ray text,p_principles jsonb,p_preview text
) returns void language plpgsql security definer set search_path=public as $$
begin
 if char_length(coalesce(p_preview,'')) > 240 then raise exception 'Preview must be 240 characters or fewer.'; end if;
 perform public.update_my_acknowledgement(p_id,p_company_name,p_website,p_image_url,p_description,p_ray,p_principles);
 update public.acknowledgement_nominations set preview=trim(coalesce(p_preview,'')) where id=p_id and submitted_by=auth.uid();
end $$;
revoke all on function public.update_my_acknowledgement_preview(uuid,text,text,text,text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.update_my_acknowledgement_preview(uuid,text,text,text,text,text,jsonb,text) to authenticated;

create function public.list_acknowledgements_preview(p_offset integer default 0,p_limit integer default 24)
returns table(id uuid,company_name text,website text,image_url text,description text,ray text,principles jsonb,created_at timestamptz,upvotes bigint,downvotes bigint,my_vote smallint,preview text)
language sql stable security invoker set search_path=public as $$
 select a.*,n.preview from public.list_acknowledgements(p_offset,p_limit) a
 join public.acknowledgement_nominations n on n.id=a.id
 order by a.created_at desc,a.id;
$$;
revoke all on function public.list_acknowledgements_preview(integer,integer) from public,anon,authenticated;
grant execute on function public.list_acknowledgements_preview(integer,integer) to anon,authenticated;

-- Keep the award inbox path and all its existing validation, including mode guards.
create function public.attach_award_preview() returns trigger language plpgsql set search_path=public as $$
begin
 if new.reason like 'AWARD NOMINATION%' and current_setting('app.validated_award_nomination',true)='true' then
  new.nomination_preview:=coalesce(current_setting('app.nomination_preview',true),'');
 end if;
 return new;
end $$;
revoke all on function public.attach_award_preview() from public,anon,authenticated;
create trigger attach_award_preview before insert on public.contact_messages for each row execute function public.attach_award_preview();
create function public.submit_award_nomination_preview(
 p_name text,p_email text,p_ray text,p_ray_label text,p_principles jsonb,p_link text,p_locale text,p_preview text
) returns void language plpgsql security definer set search_path=public as $$
begin
 if char_length(coalesce(p_preview,'')) > 240 then raise exception 'Preview must be 240 characters or fewer.'; end if;
 perform set_config('app.nomination_preview',trim(coalesce(p_preview,'')),true);
 perform public.submit_award_nomination(p_name,p_email,p_ray,p_ray_label,p_principles,p_link,p_locale);
 perform set_config('app.nomination_preview','',true);
end $$;
revoke all on function public.submit_award_nomination_preview(text,text,text,text,jsonb,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_award_nomination_preview(text,text,text,text,jsonb,text,text,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
