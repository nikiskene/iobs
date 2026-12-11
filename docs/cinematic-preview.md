# Local homepage review: /b

Updated 10 December 2026. The user approved this version for the homepage; the release notes below supersede the earlier preview-only constraints.

## Run and isolation

- Checkout: `/Users/iacy/.codex/worktrees/iobs-cinematic/iobs`
- Branch: `preview/cinematic-b`
- Preview: `http://127.0.0.1:5178/b`
- Start if needed: `npm run dev -- --host 127.0.0.1 --port 5178`
- The original `/` page, `LightHomePage.tsx`, `ScrollHero.tsx` and platform styles remain unchanged.
- No push, merge, hosting publication, schema migration or production database write was performed.
- The rejected first preview is retained locally under `.preview-history/rejected-v1/`.

## Agreed story order

1. Hero: the existing proposition and one next step.
2. Introduction: the Institute and its central idea.
3. Evidence: real public stories, ahead of the philosophy.
4. Principles: five directly selectable questions, with existing CMS explanations.
5. Seven Rays: an expanding perspective.
6. Participation: acknowledgement as the primary action, YourOS and chapters as onward paths.
7. Close: the Institute, contact and navigation.

## What changed in this revision

- Stronger sans-serif typography, the current CMS logo and its pink accents, and brighter green surfaces replace the rejected museum/gold treatment.
- A custom five-part ribbon sculpture replaces the rectangular display-case model. It uses closed surfaces, physical materials, environment lighting and a soft contact shadow.
- Principle selection rotates the sculpture. Exploring OFFER separates a component; CREATE opens the form; ECHO sends a wave through the parts; MOMENTUM keeps the form moving; LEGACY lets one component recede while the rest remains.
- All five names remain available. Drag, arrow keys and buttons provide navigation. Explanations use the existing CMS content and link to the original reading page.
- Mobile, reduced motion and failed WebGL use a deterministic SVG still derived from the same ribbon surface. The mobile branch does not request the Three.js component.
- Seven Rays expands an aperture and the field of view of the coastline image from the approved frame-planning conversation. It is an artistic illustration, not a geographic simulation.
- Public stories and chapters load near the viewport using existing read-only queries. Loading, error and empty states do not invent content.
- Existing acknowledgement reading, nomination, principles, chapter, YourOS, contact, legal and login routes remain available.

## Hero handoff

The temporary hero uses the existing real waves footage and its existing still. No additional video has been generated or installed. The rejected glass hero is not used.

When the approved, stitched 30-second film is ready, update `src/components/cinematic/heroMedia.ts` with the desktop video, mobile video and a matching poster. The hero already supports muted inline playback, pausing, offscreen suspension, reduced motion and a still fallback. The new film's joins and mobile crop must be checked after installation; neither is implied by today's checks.

## Validation

- TypeScript check passed.
- ESLint passed for the new page, sculpture and media configuration.
- Vite build and existing homepage prerender passed. The original homepage prerender still produces its existing React SSR/fetchPriority warnings.
- Browser checks at 1440 × 900 and 390 × 844: no horizontal overflow; stories and their images load; mobile menu opens and navigates; five principle controls and explanations work; exploration state and completion message work; seven perspectives remain selectable.
- Native pointer drag and keyboard arrows change the selected principle.
- Still view removes the 3D canvas. Emulated reduced motion removes both the canvas and hero video while leaving content available.
- The temporary desktop waves video reached readyState 4 and was observed playing. Responsive selection uses the mobile source at the mobile breakpoint. The global pause control removes the video and stops choreography.
- A public story link opened the existing acknowledgement page and full reading dialog. No votes, nominations, forms or other write operations were submitted.

## Remaining limits

- This is a revised visual direction for review, not a claim of artistic approval.
- The sculpture is stylized procedural artwork. It does not contain five photoreal portal worlds or authored cinematic films.
- The Seven Rays is a photographic perspective treatment, not a continuous person-to-cosmos 3D world.
- The new editorial text is English. Existing destination pages retain their current locale behavior; this preview has not received a full Arabic/RTL pass.
- Browser mobile emulation was tested; physical-phone performance and Safari were not.
- No authentication, voting, nomination submission, payment or other production write flow was tested.
- The new day-cycle hero video and its seamless loop remain pending.

## First parallax pass (superseded below)

The approved direction was retained while adding depth on desktop:

- The hero film drifts behind the headline, which moves at a different speed.
- Public story photographs move inside oversized clipped layers. The middle story travels slightly farther than the outer stories.
- The principles artwork and its background word travel at different speeds. A separate Three.js group gently turns the sculpture with scroll without changing the selected principle or overriding its controls.
- The Seven Rays photograph has a scroll layer separate from its selection-driven zoom.
- The closing statement moves gently into place.

GSAP ScrollTrigger follows native scrolling in both directions. No pinned screen, custom scrolling engine or extra scroll distance was introduced. A ResizeObserver refreshes the coordinates when public content or fonts change the page height. Context cleanup removes the transforms when motion is paused, reduced motion is enabled or the mobile breakpoint is entered.

Validation after this refinement: TypeScript, changed-file ESLint, diff checks and the build passed. Browser checks at 1440 × 900 confirmed forward/reverse hero transforms, full image coverage, story-layer movement, preserved principle selection and independent ray selection. At 390 × 844, sustained parallax transforms were absent and there was no horizontal overflow. Both the pause control and desktop reduced-motion emulation removed the added transforms, video and 3D canvas. No browser warnings or errors were reported during the final checks. Physical-device performance remains untested.

## Dramatic scroll revision (superseded by the specified sequence below)

This replaces the gentle parallax pass above. The layout, storytelling order and current visual identity are retained.

- Scroll-scrubbed movement now uses an immediate one-to-one mapping. The old timed section entrances and inertial text-follow motion were removed.
- On large desktop viewports (at least 1200 × 850), the full-height hero holds for 85% of one viewport of additional scrolling. The image pushes from 1× to 1.5× while the headline grows, moves out of frame and fades. The image then releases into the introduction.
- The three public story cards open into their grid from substantially different positions and angles, with the caption and photograph kept together. Image motion inside each frame has increased, with larger overscan to prevent exposed edges.
- The principles chapter holds for 95% of one viewport. Its five selectors, explanation and navigation stay available while the sculpture rotates about 86 degrees and scales from 0.82× to 1.2×. The large background word crosses the scene. The renderer consumes the same progress value as the pinned chapter, avoiding a competing scroll track.
- The coastline opens from a small rounded aperture into the full photograph. The closing statement grows into position.
- Smaller desktop windows retain stronger unpinned transformations. Mobile, pause and reduced-motion states use normal flow without either pinned chapter.

Checks: TypeScript and changed-file ESLint pass. Browser checks confirmed two pins at 1440 × 900, a fixed chapter position while progress advanced from 0 to 0.47 to 0.89, preserved principle selection and readable expanded explanations. The full-screen hero was observed held at top=0 with image scale increasing directly with scrolling. At 1440 × 700 and 390 × 844 there were no pins; mobile had no horizontal overflow. Pause and emulated reduced motion removed both pins, the video and the canvas. No browser errors or warnings were reported during the final checks. The original homepage source and production remain unchanged.

## Specified scene sequence

Implemented the user's scene-by-scene direction locally. Titles, rather than the repeated section numbers in the request, define the order:

1. Hero starts on a still frame with its video paused. The first scroll starts muted playback. The video remains stationary as the headline rises away.
2. The perspective statement rises as a pale full-screen panel. Halfway through its arrival, the original film slides upward. The statement holds and fades as evidence arrives.
3. Public acknowledgements shuffle and roll into their grid more strongly. The completed evidence scene splits into two inert visual curtain panels, opening left and right to reveal the principles behind it.
4. Principles are one compact scene. Pointer movement turns the sculptural composition; a click on a ribbon selects that principle, and a background click advances to the next. The existing buttons and keyboard navigation remain. Each activation opens its current CMS explanation. The scene fades away as the Rays arrive.
5. The compact Rays scene has the exact same configured film as the hero behind its expanding lens. Its exit divides the current scene into 40 rotating facets, revealing the celebration section. The film frame is captured once for the facet copies so the effect does not create 40 playing decoders.
6. The celebration keeps its acknowledgement action. YourOS was removed from this section.
7. Around the world restores the four current public chapter photographs and animates them into a grid. This follows the celebration through normal scrolling.
8. The final contact-led closing panel was removed. Contact remains available in the existing footer navigation.

The header now reuses the unchanged existing InstituteHeader, including The Institute, Principles, Acknowledgements, Chapters, Insights, YourOS, language, nomination and account controls. The footer reuses the unchanged existing InstituteFooter, with all three details groups collapsed by default.

The cinematic sequence uses CSS sticky scene tracks and scroll-driven transitions on viewports at least 1100 × 740. Smaller screens, pause and reduced-motion states keep the complete content in normal document flow. Curtain and mosaic copies are inert and aria-hidden, with duplicate IDs removed. Reversing a transition restores the accessible source and releases its temporary visual copies.

Validation: TypeScript, changed-file ESLint and production build passed. Browser checks at 1440 × 900 confirmed paused video at time 0 before scrolling, playback beginning on scroll while the film's transform stayed unchanged, the statement handoff, two curtain panels, direct principle activation by clicking the sculpture, shared hero/lens video URLs and the 40-facet exit. At 1280 × 800 both compact scenes measured exactly one viewport high. All four chapter photographs loaded. The three footer groups toggled and returned to their closed state. Mobile at 390 × 844 had no horizontal overflow, no temporary transition copies, working direct principle activation, and the preserved expandable menu. Reduced-motion emulation removed both video elements and the WebGL canvas and restored all source sections. Reversing to the top left no curtain or facet copies; the hero was again paused at time 0. No browser errors or warnings were reported during the final checks.

The existing homepage, original header/footer component sources and production remain unchanged. The new user-produced film is still pending; the shared source remains the existing waves clip. Physical-device performance and Safari remain unverified.

## Brand typography, spacing and load optimization — 10 December 2026

Verified the live iobs.cc computed styles: Cormorant Garamond 400 for headings, DM Sans for navigation and body copy. The preview now uses the existing theme font variables and locally hosted font files. Refined serif tracking, line heights, optical heading sizes, section gaps, card captions and mobile proportions. Enlarged small controls and corrected muted text contrast without changing the approved scene sequence.

The paused hero now loads only its poster initially. Video is created on scroll/play and only near the visible scene; both scenes still share the same film source. The Three.js component is requested as its sculpture approaches the viewport. Static and direct-navigation fallbacks remain available. Added a valid robots.txt instead of allowing the SPA fallback HTML to answer that request.

Measured the final production build, served at http://127.0.0.1:4178/b, with Lighthouse 13.8.0, fresh browser storage, the standard simulated mobile profile and desktop preset. No custom CPU/network relaxation or content suppression was used. The four requested web quality categories were selected; the experimental agentic-browsing category was excluded.

| Category | Mobile | Desktop |
| --- | ---: | ---: |
| Performance | 97 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |

Mobile FCP 0.9 s, LCP 2.6 s, TBT 10 ms, CLS 0. Desktop FCP 0.4 s, LCP 0.7 s, TBT 0 ms, CLS 0.001. The initial mobile network log contains no MP4 or Pentad/Three.js requests. The earlier baseline was 86/92/100/92. Reports: artifacts/lighthouse/final-mobile.report.html and final-desktop.report.html, with JSON alongside them.

Typecheck, changed-file ESLint and production build passed. Visual checks at 1440 × 900 and 390 × 844 confirmed the brand fonts, readable spacing and no horizontal overflow. Expanded Legacy content remains within the compact desktop scene. Film playback starts after scrolling, and returning to the top restores the paused poster. No browser errors were observed.

These are local lab results, not a Google ranking or deployed PageSpeed guarantee. Hosting, cache/compression headers, the eventual replacement film, real networks, Safari and physical devices still require verification. Google field measurements require a public deployment and sufficient traffic; see https://developers.google.com/speed/docs/insights/v5/about. No deploy, merge, push or database write was performed. Original homepage and shared header/footer sources remain unchanged.

## Homepage promotion

The approved cinematic design is now the synchronous `/` route, preserving server-rendered public content and hydration. `/b` remains a local alias; the existing production 301 points `/b` to `/`. Responsive state initializes consistently on server and client and updates after mounting. The previous LightHomePage and its assets remain in Git for rollback. Existing database migrations and functions are not part of this release. The acknowledgement photographs remain until the user supplies the three Mux playback IDs.

## New Mux hero film — 11 December 2026

Replaced the waves with playback ID `77tghnB4iygVMhkZhsGZK013M019tUbvgEa7G8aMM93VI` in both the hero and the expanding lens. The 20.083-second film ends on a brighter coastline with birds; it does not intrinsically match its opening frame. Two adaptive HLS decoders now overlap the ending and opening through a 1.8-second smoothstep dissolve. The incoming film keeps advancing after the handoff; only the hidden outgoing decoder seeks back to zero. This removes the hard reset but is a dissolve, not a claim that the source frames match perfectly.

The blend follows decoded incoming video time. If the next stream is delayed, the outgoing frame remains visible underneath it. HLS.js is dynamically loaded after playback is enabled, with native HLS used when supported. Both players are muted, pause offscreen/in hidden tabs, release resources on unmount, and share the same configured source. The local 57 KB poster is the film's opening frame, preloaded in HTML; reduced-motion and failure modes retain it.

Checks passed: typecheck, changed-file ESLint, production build and `node tests/film-loop.mjs`. The loop test covers two alternating handoffs, pausing, a stalled incoming decoder and delayed standby readiness. Browser playback confirmed both real handoffs, including incoming opacity 0.600644 at time 1.045 s over an opaque outgoing frame at 19.388 s, then incoming playback continuing beyond the fade. Mobile 390 × 844 streamed at 640-pixel width with no overflow or console errors. Reduced motion removed all video elements. Local production Lighthouse scored 100/100/100/100 and logged no initial streaming/decoder requests. These local scores do not supersede the previously reported live-network performance limitation. Native Safari/iOS playback remains unverified on a physical device.

## Voices web restoration — prepared 11 December 2026

The new `/voices` page replaces the invitation-only placeholder with the browser recording/upload studio, private personal submissions and a paginated gallery. The homepage adds a Voices invitation after the celebration section. `/admin/content/voices` is linked from the existing admin navigation and provides watch/review/approve/reject controls. Approval publishes; rejection or withdrawal removes a film from the public listing.

The supplied original transparent `frame.png` is included unchanged as `src/assets/voices-frame.png`. It overlays each thumbnail while paused and disappears on actual playback, returning on pause/end. A local generated 3-second MP4 verified still generation, playback/frame transitions and mobile layout. Test media was not submitted or published. Camera capture and a signed-in production submission/review cycle still require end-to-end verification.

Submissions require an active existing account and acceptance of the existing versioned media release. Draft recording/upload selection is local until explicit submission. Login opens separately to retain the in-memory local preview. New browser films use a separate private `voice-videos` bucket and `web_voices` table. Existing native recordings and their automated review path are untouched. Anonymous access is restricted to human-approved films with current speaker permission. Submitted objects cannot be overwritten/deleted by clients, even if an older permissive storage policy exists. Signed playback URLs are requested for five minutes by the client.

Validation completed: typecheck, changed-file ESLint, production build and `npm run test:voices`. The local PGlite test covers consent, owner/admin separation, incomplete uploads, private pending films, mandatory human approval, immutable files, rejection, withdrawal and legacy storage policies. Browser checks at desktop and 390px mobile confirmed the supplied frame over a decoded still, removal during playback, return after ending, thumbnail readiness and no horizontal overflow.

Deployment is pending explicit permission for production database writes. Automatic approval review rejected execution of `supabase/migrations/20261211120000_web_voices.sql` because the earlier no-production-database-writes instruction remains retained. No production schema, bucket, function or submission changes were applied. The web release has not been pushed/published, because it depends on that migration. The concrete migration adds only the browser Voices table, private bucket and scoped RPC/RLS functions; it does not edit existing records. Apply it only after the user explicitly approves this production database change, register its migration version, verify anonymous denial/published-only listing, then publish the tested web build and complete signed-in device QA.

## Admin imports and existing signed waivers — prepared 11 December 2026

Voices admin now has multi-file imports with one local framed preview, still image, speaker name and optional existing signed waiver per clip. Uploads run sequentially and retain upload IDs for retry without replacing sealed files. A clip can be saved as a private draft without a waiver. Admins search existing signed waivers by name/email, inspect the original legal text and signature, confirm the speaker/scope, and link that record. One waiver may be associated with several recordings; no new signature or uploader self-consent is fabricated. A linked waiver's full signed name becomes the gallery name.

The review list includes drafts and shows waiver association controls for existing clips. Linking/changing permission clears previous approval and requires a fresh review; withdrawn clips cannot be revived by relinking. Regular contributors still have the one-minute recorder limit; admin imports permit longer finite-duration films within the existing 100 MB bucket limit. Existing native-app videos and waiver records are not modified.

Database extension: `supabase/migrations/20261211180000_admin_voice_uploads.sql`. It adds waiver association/provenance fields to web voices, admin-only lookup/create/link RPCs, waiver-based permission checks and admin access to stored signature images. Existing signed signature objects must be present. No production migration has been applied by the assistant; prepared for the user's manual SQL workflow before web publication.

Extended PGlite checks passed: non-admin lookup/import/linking denied, actual signature required, multiple clips linked to one waiver, original speaker name used, pending films remain private, changing waivers forces re-review, missing signatures and withdrawn clips stay out of public listings. The original owner-consent, immutability and legacy-policy checks still pass. Local component review with two generated 3-second test clips confirmed multi-selection, decoded previews, generated stills and no desktop/mobile overflow. Test clips stayed local and were not uploaded. The isolated review HTML was removed and is not part of the production build. Real admin import, waiver selection, signature access and publication require authenticated verification after the SQL and web release are deployed.
