-- Read-only verification after applying 20261217140000_voice_waiver_directory.sql.
select
 to_regprocedure('public.list_admin_voice_waivers(text,integer)') is not null as waiver_directory_available,
 to_regprocedure('public.correct_voice_waiver_name(uuid,text)') is not null as waiver_name_editing_available,
 not exists(select 1 from public.media_waivers where original_full_name is null or length(trim(original_full_name))=0) as original_names_preserved,
 exists(select 1 from pg_trigger where tgrelid='public.media_waivers'::regclass and tgname='capture_waiver_original_name' and not tgisinternal) as new_signed_names_preserved;
-- All four values should be true.
