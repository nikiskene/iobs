# Voices editing and deletion release

Approval discoverability was published separately in e53b1b3. The editor/deletion update must not be pushed before the database migration is applied.

1. Run `supabase/migrations/20261212120000_voice_editing_and_delete.sql` once in the production Supabase SQL Editor (same project as the previous two Voices migrations). No existing video files are changed by the migration.
2. Publish the prepared frontend after successful SQL execution.
3. As a signed-in admin, open `/admin/content/voices`. Choose All clips. Link a signed waiver where missing, review the clip, tick the review confirmation and select Approve and publish. Admin imports require the same approval as contributor uploads.
4. Check a real clip: edit the thumbnail/start/end, save for review, confirm it disappears publicly, approve it again, and confirm the selected playback range. MP4 is the most reliable cross-browser source format.
5. Deletion requires a confirmation. It hides the clip first, then removes all video/poster objects under that clip's exact directory through the Storage API. A withdrawn audit row and the original signed waiver remain. If removal fails, use Retry file deletion. Already downloaded files/browser buffers cannot be recalled.

Trimming is non-destructive playback metadata, not transcoding or redaction: the original full media remains stored and a signed source URL can still retrieve it. Clips are not exported as new shortened files. The browser controls playback boundaries; this is not frame-accurate editing software. Public original-source uploads retain the existing 60-second limit and all files retain the 100 MB cap.

Validation: PGlite security tests (all three migrations), TypeScript, targeted ESLint, production build; local browser timeline/thumbnail capture, selected-range preview and narrow-screen overflow checks. No test media was uploaded, no production clip was approved/deleted, and authenticated production end-to-end testing remains for the real admin session.

## Admin publication without a signed waiver

Run `supabase/migrations/20261212160000_voice_admin_permission.sql` manually before publishing this follow-up. Existing self-consent and linked-waiver flows keep working. In the uploaded clip review card, select **Publish without a signed waiver**, explain the basis (for example non-human footage or permission given directly), confirm responsibility, and save. This records the admin, time and private explanation, without creating a waiver. The normal watch/review/approve step remains required. Changing the basis removes publication pending fresh approval. Replacing it with a signed waiver clears the alternate basis. Withdrawn/deleted clips cannot be revived with this option.

Validated with all four migrations in PGlite: non-admin and anonymous attempts denied, private notes omitted from the public gallery, explicit basis required, no immediate publication, long admin clips supported, fresh review on changes, and withdrawn clips kept private. No production SQL or publication is performed until the user confirms migration success.

## Optional IOBS frame

Run `supabase/migrations/20261212170000_voice_frame_visibility.sql` after the admin permission migration. Each active admin review card offers **Remove frame**, changing to **Add frame** for reversal. The gallery and existing-clip editor respect this setting. All existing/new clips default to the frame being visible. This changes only the IOBS thumbnail overlay, not imagery embedded inside the uploaded video. It leaves publication status unchanged because the source video and selected thumbnail are unchanged. Only administrators can save the setting; withdrawn/deleted records cannot be changed.

## Direct approval without a linked waiver

The approval panel no longer requires separately opening/saving the publication-basis form for an admin upload without a waiver. The main review checkbox explicitly authorizes publication without a signed waiver; clicking Approve and publish records that admin authorization (with the optional review note), submits a draft if needed, then performs normal review. Failed permission/submission calls stop before approval. Existing linked waivers and previously recorded admin bases are preserved. No new SQL is required. The flow regression test is `node tests/voice-review-flow.mjs`.

## Public speaker names

Run `supabase/migrations/20261217120000_voice_public_speaker_name.sql` manually before publishing this frontend. Linking or changing a signed waiver preserves the entered speaker name. Permission checks use the linked signed release independently of the public display name; signature, release version, admin identity confirmation and publication review still apply.

The admin review card includes **Public speaker name** so an overwritten name (for example Carol Lim) can be corrected without re-uploading. Saving the name preserves approval and the private original waiver. Previously overwritten names cannot be recovered automatically; select the correct clip and enter the intended name. No existing records or duplicate uploads are modified by this migration.

## Signed-waiver directory and name corrections

Run `supabase/migrations/20261217140000_voice_waiver_directory.sql` manually, then `docs/voices-waiver-directory-verify.sql` (all four checks should be true), before publishing the frontend. Voices admin now has a **Signed waivers** section and navigation link, with name/email search, pagination, release/signature inspection, and **Save waiver name**. Corrections update the name used by the waiver picker while retaining the original signed name and a private admin/time/before/after history. Existing and future signatures retain their original entered name. Clip names, approvals, links and legal/signature content are unchanged.
