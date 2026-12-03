begin;
-- The production nomination RLS predicate calls an admin-only helper. Read only
-- the approved public projection, as the existing list_acknowledgements RPC does.
create or replace function public.list_acknowledgements_preview(p_offset integer default 0,p_limit integer default 24)
returns table(id uuid,company_name text,website text,image_url text,description text,ray text,principles jsonb,created_at timestamptz,upvotes bigint,downvotes bigint,my_vote smallint,preview text)
language sql stable security definer set search_path=public as $$
 select a.*,n.preview from public.list_acknowledgements(p_offset,p_limit) a
 join public.acknowledgement_nominations n on n.id=a.id
 where n.is_visible
 order by a.created_at desc,a.id;
$$;
revoke all on function public.list_acknowledgements_preview(integer,integer) from public,anon,authenticated;
grant execute on function public.list_acknowledgements_preview(integer,integer) to anon,authenticated;
notify pgrst,'reload schema';
commit;
