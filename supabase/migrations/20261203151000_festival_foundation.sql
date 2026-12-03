begin;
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
commit;
