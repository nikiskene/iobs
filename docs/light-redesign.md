# Light platform redesign

## Deployment

The redesign is developed on `feature/light-platform-redesign` in the existing
`nikiskene/iobs` repository. The production baseline is `97c53bb`.
A draft pull request uses the existing Netlify project's Deploy Preview pipeline.
The approved redesign is the main `/` homepage. `/b` and `/b1` permanently
redirect to it. The previous HomeV3 homepage and its private components/styles
have been removed; their history remains in Git. Shared CMS content and the
protected member and admin routes are retained.
No separate Netlify project or database is required. Production promotion is a
separate step after visual and workflow review. Previous code remains in Git.

## Content and operations

- `/admin/content/pages` connects every public section to its current editor.
- `/admin/content/site-copy` manages homepage sections, navigation labels, footer,
  page copy and translations through the existing `award_site_content` table.
- The CMS includes a generated page-text catalogue. Refresh it with
  `node scripts/build-page-copy-catalog.mjs` when adding translated page text.
- CMS section order is read by `CmsSections`; new homepage sections are sorted
  by their display order. The original scale text is retained.
- Publishing markers expose only section visibility, preventing hidden built-in
  fallbacks from reappearing while draft rows remain protected by existing RLS.
- `/admin/settings/design` manages the light design's colours, logo and fonts.
  Existing `site_settings` records remain under `/admin/settings/legacy-design`.
- Acknowledgements, nominations, chapter management, users, Work, waivers, email,
  events, expeditions and BEAU retain their existing services and permissions.
- Waiver legal text remains versioned alongside its signing service rather than
  becoming an unversioned page-text override.

The preview uses the existing backend. Saving content or submitting forms writes
to the same backend as production; public/shared record edits should be deliberate.
The redesign adds two backwards-compatible preview migrations:
`20261203120000_nomination_preview.sql` and
`20261203123000_public_preview_list.sql`. Both were applied to the existing
backend on 3 December 2026 and recorded in its migration ledger. They add a
240-character preview to company submissions and the award inbox; the old APIs
remain available. The homepage and acknowledgement gallery use the same company
preview, falling back to the full description when blank. Published gallery
reads expose only approved records. Member edits retain owner checks and return
the entry to moderation. No existing descriptions or approvals were changed.

## Mobile and iOS

The website is designed for phone layouts as well as desktop. Public navigation
and authenticated workspace navigation are available at mobile widths. Forms
retain native inputs, adequate touch targets and their original validation.
Reduced-motion preferences disable the ocean video. The video blends two ready
playback instances at the loop boundary and pauses in background tabs.

`apps/ios` contains a SwiftUI companion prototype with native Discover,
Acknowledgements, story detail, Chapters and Account screens. It reads the same
CMS and public RPCs and supports existing Supabase sign-in with Keychain session
storage. Work, waivers, inbox, email settings and administration open their
existing web tools, with a separate browser session where needed.

Compact layouts use one column; wider layouts use adaptive grids and a split
hero, including when a device changes available width. The prototype compiles
for the iOS Simulator. See `apps/ios/README.md` for configuration and remaining
physical-device, localization, signing and App Store work. No release or
TestFlight distribution has been performed. Authorization and business rules
remain on the backend.

## Verification

Run `npm run typecheck`, `npm run build`, `node tests/cms-publication.mjs`, and the
existing relevant database-security checks. Browser QA should cover phone and
desktop, Arabic RTL, the film boundary, public detail pages, and login redirects.
Do not create test members, nominations, mailboxes or signatures in production.

## Homepage refinement, 3 December 2026

Desktop uses the ocean film as a full-width background with a solid light panel
for the claim. The five questions use compact typography with principle names
revealed on expansion; their copy remains in the CMS. Four smaller story cards
show two preview lines and a ray disclosure. The seven impact rays share one row,
with rotated labels on phones. Footer link groups use native disclosures and the
copyright/cookies/edition controls share a row. Other page content is retained.

## Scroll sequence

On desktop (900px and wider with motion enabled), a single pinned ocean film
supports three scroll-driven scenes: measure, principles and scale. The film is
paused initially and starts on the first scroll; its manual pause/play control
remains available. Scene text fades out before the next scene fades in. The left
navigator's marker moves with scroll progress and its links jump to each scene.
The ray scene holds before ordinary scrolling resumes into the motto and other
light sections. Inactive scenes are inert and hidden from assistive navigation.
Small screens and reduced-motion preferences use a normal document sequence;
reduced motion also removes the videos. Navigation labels remain CMS editable.
