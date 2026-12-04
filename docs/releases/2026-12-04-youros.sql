-- YourOS: fresh release only; do not rerun after it has been applied.
begin;
-- Private identity records; there is deliberately no public-display flag.
create table public.your_os_identities (
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 answers jsonb not null,
 statement text not null check(length(statement) between 8 and 500),
 framework text not null check(length(framework) between 1 and 60),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.your_os_identities enable row level security;
revoke all on public.your_os_identities from anon, authenticated;
grant select on public.your_os_identities to authenticated;
create policy your_os_owner_read on public.your_os_identities for select to authenticated using(user_id=auth.uid());
create index your_os_owner_date on public.your_os_identities(user_id,updated_at desc);

create function public.save_your_os_identity(p_id uuid,p_answers jsonb,p_statement text,p_framework text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare actor uuid:=auth.uid(); item public.your_os_identities;
begin
 if actor is null or not exists(select 1 from public.profiles where id=actor) then raise exception 'Sign in with an Institute profile to save your identity'; end if;
 if p_id is null or p_answers is null or jsonb_typeof(p_answers)<>'object'
 or coalesce(p_answers->>'subject','') not in ('individual','organization')
 or coalesce(p_answers->>'activity','') not in ('product','service','administration','other')
 or length(btrim(coalesce(p_answers->>'doing',''))) not between 2 and 320
 or length(btrim(coalesce(p_answers->>'special',''))) not between 2 and 320
 or length(btrim(coalesce(p_answers->>'proud',''))) not between 2 and 320
 or octet_length(p_answers::text)>5000
 or length(btrim(coalesce(p_statement,''))) not between 8 and 500
 or length(coalesce(p_framework,'')) not between 1 and 60 then raise exception 'Check your four answers and identity'; end if;
 insert into public.your_os_identities(id,user_id,answers,statement,framework)
 values(p_id,actor,jsonb_build_object('subject',p_answers->>'subject','activity',p_answers->>'activity','doing',btrim(p_answers->>'doing'),'special',btrim(p_answers->>'special'),'proud',btrim(p_answers->>'proud')),btrim(p_statement),p_framework)
 on conflict(id) do update set statement=excluded.statement,framework=excluded.framework,answers=excluded.answers,updated_at=now()
 where your_os_identities.user_id=actor returning * into item;
 if item.id is null then raise exception 'Identity unavailable'; end if;
 return to_jsonb(item);
end $$;
revoke all on function public.save_your_os_identity(uuid,jsonb,text,text) from public,anon;
grant execute on function public.save_your_os_identity(uuid,jsonb,text,text) to authenticated;

-- Only salted hashes, results and token counts are cached. No raw answers/IPs.
create table public.your_os_requests (
 id uuid primary key, scope_hash text not null, input_hash text not null,
 authenticated boolean not null, state text not null default 'pending' check(state in ('pending','complete','failed')),
 result jsonb, model text, input_tokens integer not null default 0, output_tokens integer not null default 0,
 created_at timestamptz not null default now()
);
alter table public.your_os_requests enable row level security;
revoke all on public.your_os_requests from public,anon,authenticated;
grant all on public.your_os_requests to service_role;
create index your_os_request_scope on public.your_os_requests(scope_hash,created_at desc);
create function public.reserve_your_os_request(p_id uuid,p_scope text,p_input text,p_authenticated boolean)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare item public.your_os_requests; cutoff timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_id is null or p_scope !~ '^[a-f0-9]{64}$' or p_input !~ '^[a-f0-9]{64}$' or p_authenticated is null then raise exception 'Invalid request'; end if;
 -- A single short transaction makes the global allowance and retries atomic.
 perform pg_advisory_xact_lock(790421812);
 delete from public.your_os_requests where created_at<now()-interval '25 hours';
 select * into item from public.your_os_requests where id=p_id;
 if found then
  if item.scope_hash<>p_scope or item.input_hash<>p_input then return jsonb_build_object('status','conflict'); end if;
  return jsonb_build_object('status',item.state,'result',item.result);
 end if;
 select * into item from public.your_os_requests where scope_hash=p_scope and input_hash=p_input and state='complete' and created_at>now()-interval '24 hours' order by created_at desc limit 1;
 if found then return jsonb_build_object('status','complete','result',item.result); end if;
 if (select count(*) from public.your_os_requests where scope_hash=p_scope and created_at>=cutoff)>=(case when p_authenticated then 10 else 3 end)
 or (select count(*) from public.your_os_requests where created_at>=cutoff)>=250 then return jsonb_build_object('status','limited'); end if;
 insert into public.your_os_requests(id,scope_hash,input_hash,authenticated) values(p_id,p_scope,p_input,p_authenticated);
 return jsonb_build_object('status','reserved');
end $$;
revoke all on function public.reserve_your_os_request(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.reserve_your_os_request(uuid,text,text,boolean) to service_role;

insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261204120000','your_os',array['Applied from the canonical YourOS release']);
commit;
begin;
-- Existing project cron extension, also used by identity discovery.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('your-os-private-cache-cleanup','17 * * * *',$cleanup$delete from public.your_os_requests where created_at < now() - interval '24 hours'$cleanup$);

insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261204120100','your_os_cache_cleanup',array['Applied from the canonical YourOS release']);
commit;

select tablename,rowsecurity from pg_tables where schemaname='public' and tablename in ('your_os_identities','your_os_requests');
select jobname,active from cron.job where jobname='your-os-private-cache-cleanup';

begin;
insert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,display_order,is_active) values
('your_os_intro','en','your_os','YourOS · Based on WorldOS','What do you want to be known for?','Create your identity','Four simple questions. Three possible identities. A starting point for the choices you make next.',800,true),
('your_os_identity','en','your_os','WorldOS','Identity',null,'Who you want to be.',801,true),
('your_os_choices','en','your_os','WorldOS','Choices',null,'Decisions that make it real.',802,true),
('your_os_speed','en','your_os','WorldOS','Speed',null,'Turn intention into action and learn.',803,true),
('your_os_question_1','en','your_os','Question 1','Is this about you or your organization?',null,'Individual or organization.',811,true),
('your_os_question_2','en','your_os','Question 2','What do you do?',null,'Name the product, explain the service, or name the level of authority.',812,true),
('your_os_question_3','en','your_os','Question 3','What makes you special?',null,'A few words are enough.',813,true),
('your_os_question_4','en','your_os','Question 4','What are you most proud of?',null,'One example is enough.',814,true)
on conflict(content_key,locale) do nothing;

insert into supabase_migrations.schema_migrations(version,name,statements) values ('20261204120200','your_os_copy',array['Canonical YourOS CMS release']);
commit;
