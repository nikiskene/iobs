-- Read-only verification after applying the public speaker name migration.
select
 position('speaker_name=w.full_name' in pg_get_functiondef('public.link_web_voice_waiver(uuid,uuid)'::regprocedure)) = 0 as waiver_preserves_public_name,
 position('w.full_name' in pg_get_functiondef('public.web_voice_has_permission(uuid)'::regprocedure)) = 0 as permission_independent_of_public_name,
 to_regprocedure('public.set_web_voice_name(uuid,text)') is not null as name_correction_available;
-- All three values should be true.
