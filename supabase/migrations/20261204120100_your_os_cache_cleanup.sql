begin;
-- Existing project cron extension, also used by identity discovery.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('your-os-private-cache-cleanup','17 * * * *',$cleanup$delete from public.your_os_requests where created_at < now() - interval '24 hours'$cleanup$);
commit;
