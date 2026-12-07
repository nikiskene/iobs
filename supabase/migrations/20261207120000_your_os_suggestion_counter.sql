begin;
lock table public.your_os_requests in share row exclusive mode;
-- Keep only a request ID and count after the private result cache expires.
create table public.your_os_generation_counts (
 request_id uuid primary key,
 suggestions integer not null check (suggestions > 0),
 created_at timestamptz not null default now()
);
alter table public.your_os_generation_counts enable row level security;
revoke all on public.your_os_generation_counts from public, anon, authenticated;

create table public.your_os_suggestion_counter (
 singleton boolean primary key default true check (singleton),
 total bigint not null default 0 check (total >= 0),
 counting_since timestamptz not null default now()
);
alter table public.your_os_suggestion_counter enable row level security;
revoke all on public.your_os_suggestion_counter from public, anon, authenticated;
insert into public.your_os_suggestion_counter(singleton) values(true);

create function public.count_your_os_suggestions()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare n integer; added integer;
begin
 if new.state <> 'complete' or jsonb_typeof(new.result->'suggestions') is distinct from 'array' then return new; end if;
 n := jsonb_array_length(new.result->'suggestions');
 if n = 0 then return new; end if;
 insert into public.your_os_generation_counts(request_id,suggestions,created_at)
 values(new.id,n,new.created_at) on conflict(request_id) do nothing;
 get diagnostics added = row_count;
 if added = 1 then
  update public.your_os_suggestion_counter set total=total+n where singleton;
 end if;
 return new;
end $$;
revoke all on function public.count_your_os_suggestions() from public,anon,authenticated;
create trigger your_os_count_success after insert or update of state,result on public.your_os_requests
for each row execute function public.count_your_os_suggestions();

-- Recover only completed suggestions still present, without estimating expired history.
insert into public.your_os_generation_counts(request_id,suggestions,created_at)
select id,jsonb_array_length(result->'suggestions'),created_at from public.your_os_requests
where state='complete' and jsonb_typeof(result->'suggestions')='array'
and jsonb_array_length(result->'suggestions')>0;
update public.your_os_suggestion_counter set
 total=(select coalesce(sum(suggestions),0) from public.your_os_generation_counts),
 counting_since=least(counting_since,coalesce((select min(created_at) from public.your_os_generation_counts),counting_since));

create function public.get_your_os_suggestion_count()
returns jsonb language sql stable security definer set search_path=public,pg_temp as $$
 select jsonb_build_object('total',total,'counting_since',counting_since)
 from public.your_os_suggestion_counter where singleton
$$;
revoke all on function public.get_your_os_suggestion_count() from public;
grant execute on function public.get_your_os_suggestion_count() to anon,authenticated;
commit;
