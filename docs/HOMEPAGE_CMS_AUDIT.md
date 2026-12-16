# Current homepage CMS audit — 15 December 2026

## Findings and corrections

The active homepage is src/pages/scroll/ScrollPreviewPage.tsx. Its predecessor /b1 had been promoted while most editorial text still came from code. The old Site Copy screen continued to expose earlier light and V3 homepage entries, including an edited light_question_offer that the homepage never read. The new editor is /admin/content/homepage and shares a schema with the public renderer. It exposes 65 blocks and 172 content fields; all have rendered consumers.

- Preserved the complete three Institute readings and five principle readings, including reflection questions, research citations, caveats and source links. These now live in normal CMS records with Markdown bodies, not disconnected code-only prose. The schema provides the same complete copy until the manual seed is applied.
- The five principle cards and /principles reference page share one source. Old V3 principle records remain in the read-only archive.
- Connected ocean copy, film and poster; every section introduction; five principles; seven rays; full readings; navigation, links and footer; eight optional image slots; and the signed-out/awaiting-access BEAU introductions. Section visibility and order control the actual public layout.
- Added live snippets from the page's rendering components, plus a private iframe of the actual homepage layout. Drafts are held in browser memory until Save changes. Preview messages require the same origin and the actual parent window, and accept only registered content keys and typed fields. Navigation and interactive BEAU actions are disabled inside the preview; preview visits do not send analytics page events.
- The imported-source audit separates 58 page-text entries from 7 unreachable old source files. Older hero/V3/motto records are also archived. Nothing is deleted. The archive is read-only. Obsolete /b and /b1 URLs redirect to /; old homepage CMS and About editor links redirect to their current owners.
- Current acknowledgement records were already shared by the homepage and gallery. The photo-save failure was a null preview value sent to a NOT NULL column. Empty previews are now saved as empty strings. The editor verifies the returned photo URL, shows errors beside the form, has an obvious top save action, preserves uploaded assets for retry, and renders the same public card as a live preview.
- A same-account authentication refresh no longer unmounts the editor. Navigation/reload warnings protect unsaved changes. Saved edits broadcast across tabs; public copy, acknowledgements, chapter data and voices refresh when returning to the page.

## Collection and service owners

| Homepage content | Authoritative source | Editor |
| --- | --- | --- |
| Editorial copy, full readings and links | award_site_content, registered current keys below | /admin/content/homepage |
| Acknowledgement photos, previews, full stories and principle answers | acknowledgement_nominations; approved projection via list_acknowledgements_preview | /admin/content/acknowledgements |
| Chapter names, cities, photos and stories | chapters, status active | /admin/members/chapters |
| Approved films and speaker metadata | list_public_web_voices; existing consent/approval pipeline | /admin/content/voices |
| Logo, fonts and global design | light_design | /admin/settings/design |
| Other page strings and translations | reachable page_text/translation records | /admin/content/site-copy |
| Historical layouts and unreachable strings | original records retained, read-only | /admin/content/site-copy?view=archive |

System labels (loading/error/retry, collection counts, playback controls), authenticated names, access checks, votes and timestamps remain application behavior. The approved /1p screen and portrait print edition are separate templates and were not rewritten in this cleanup. Partner logos remain owned by their editor and appear on the existing inner-page footer, not as a fabricated new homepage collection.

## Manual SQL

Run supabase/migrations/20261215160000_current_homepage_cms.sql yourself. It inserts the 65 registered English entries with complete text and uses ON CONFLICT DO NOTHING. It never replaces existing Offer edits, hero copy, image URLs, visibility or historical content. The final SELECTs check the entry count and retained long-copy lengths. No migration was executed by the agent. Editing an individual missing entry also saves it normally through the existing admin permissions.

The earlier homepage-images bucket migration remains required for uploading optional homepage photography. No new storage or access permissions are introduced by this content seed.

## Validation

- TypeScript and production build.
- Local database seed twice: 65 entries, existing author edits preserved, eight complete long readings and source URLs unchanged.
- Browser tests: all 172 exposed content fields reach rendered signed-in/signed-out text, links, media requests or alt attributes; mini and actual-layout drafts do not publish; failed saves retain drafts; image uploads stage locally; visibility, ordering, cross-tab refresh and access gates work.
- Regression reproduces the real NOT NULL preview constraint: blank preview plus photo saves while ownership, approval and full narrative remain intact.
- Desktop and phone screenshots inspected. Physical Safari/iPad/Duo behavior is not claimed from Chromium fixtures. The real Safari acknowledgement failure was reproduced and both requested handover photos were saved through the live editor and verified through the public feed.

## Field inventory

| Area | Block | Key | Editable fields | Preview destination |
| --- | --- | --- | --- | --- |
| Opening | Ocean opening | `light_hero` | Eyebrow; Main heading; Statement; Scroll invitation; Ocean video URL (HTTPS); Poster image URL (HTTPS) | /#b1-title |
| The Institute | The Institute introduction | `light_home_institute` | Section label; Heading; Introduction | /#institute |
| Acknowledgements | Acknowledgements introduction | `light_stories` | Section label; Heading; Introduction | /#acknowledgements |
| Five principles | Five principles introduction | `light_principles` | Section label; Heading; Introduction | /#principles |
| Seven rays | Seven rays introduction | `light_scale` | Section label; Heading; Introduction | /#rays |
| Chapters | Chapters introduction | `light_chapters` | Section label; Heading; Introduction | /#chapters |
| Voices | Voices introduction | `light_home_voices` | Section label; Heading; Introduction | /#voices |
| YourOS | YourOS introduction | `light_home_youros` | Section label; Heading; Introduction | /#youros |
| Founding partners | Founding partners introduction | `light_home_partners` | Section label; Heading; Introduction | /#partners |
| The Institute | About | `light_home_institute_introduction` | Collection tab label; Card heading; Lead sentence; Full reading (Markdown) | /#institute |
| The Institute | What makes success beautiful? | `light_home_institute_approach` | Collection tab label; Card heading; Lead sentence; Full reading (Markdown) | /#institute |
| The Institute | An invitation | `light_home_institute_invitation` | Collection tab label; Card heading; Lead sentence; Full reading (Markdown) | /#institute |
| The Institute | Team | `light_home_institute_team` | Collection tab label; Card heading; Lead sentence; Full reading (Markdown) | /#institute |
| The Institute | An invitation · chapters | `light_home_institute_chapters` | Chapter invitation | /#institute |
| Principles page | 01 · Offer | `light_question_offer` | Descriptor; Main question; Shift / contrast line; Explanation | /principles#offer |
| Principles page | Offer · full reading | `light_home_reading_offer` | Reading heading; Full reading and research (Markdown) | /principles#offer |
| Principles page | 02 · Create | `light_question_create` | Descriptor; Main question; Shift / contrast line; Explanation | /principles#create |
| Principles page | Create · full reading | `light_home_reading_create` | Reading heading; Full reading and research (Markdown) | /principles#create |
| Principles page | 03 · Echo | `light_question_echo` | Descriptor; Main question; Shift / contrast line; Explanation | /principles#echo |
| Principles page | Echo · full reading | `light_home_reading_echo` | Reading heading; Full reading and research (Markdown) | /principles#echo |
| Principles page | 04 · Momentum | `light_question_momentum` | Descriptor; Main question; Shift / contrast line; Explanation | /principles#momentum |
| Principles page | Momentum · full reading | `light_home_reading_momentum` | Reading heading; Full reading and research (Markdown) | /principles#momentum |
| Principles page | 05 · Legacy | `light_question_legacy` | Descriptor; Main question; Shift / contrast line; Explanation | /principles#legacy |
| Principles page | Legacy · full reading | `light_home_reading_legacy` | Reading heading; Full reading and research (Markdown) | /principles#legacy |
| Principles page | 1 · Me | `light_home_ray_1` | Ray name; Statement; Reflection question; Explanation | /principles#ray-1 |
| Principles page | 2 · My community | `light_home_ray_2` | Ray name; Statement; Reflection question; Explanation | /principles#ray-2 |
| Principles page | 3 · My team | `light_home_ray_3` | Ray name; Statement; Reflection question; Explanation | /principles#ray-3 |
| Principles page | 4 · My company | `light_home_ray_4` | Ray name; Statement; Reflection question; Explanation | /principles#ray-4 |
| Principles page | 5 · My country | `light_home_ray_5` | Ray name; Statement; Reflection question; Explanation | /principles#ray-5 |
| Principles page | 6 · The whole world | `light_home_ray_6` | Ray name; Statement; Reflection question; Explanation | /principles#ray-6 |
| Principles page | 7 · Beyond our world | `light_home_ray_7` | Ray name; Statement; Reflection question; Explanation | /principles#ray-7 |
| Navigation & footer | Footer statement | `light_footer` | Statement; Copyright name | /#footer |
| Navigation & footer | Header statement | `light_home_header` | Header statement | /#b1-title |
| Navigation & footer | The Institute · menu label | `light_home_nav_institute` | Menu label | /#institute |
| Navigation & footer | Five principles · menu label | `light_home_nav_principles` | Menu label | /#principles |
| Navigation & footer | Chapters · menu label | `light_home_nav_chapters` | Menu label | /#chapters |
| Navigation & footer | Voices · menu label | `light_home_nav_voices` | Menu label | /#voices |
| Navigation & footer | YourOS · menu label | `light_home_nav_youros` | Menu label | /#youros |
| Links & buttons | Meet the team | `light_home_action_institute_team` | Link text; Destination | /#institute |
| Links & buttons | Join or open a chapter | `light_home_action_institute_chapters` | Link text; Destination | /#institute |
| Links & buttons | Submit a success | `light_home_action_institute_submission` | Link text; Destination | /#institute |
| Links & buttons | More information | `light_home_action_feature_rays` | Link text; Destination | /#rays |
| Links & buttons | View more | `light_home_action_feature_voices` | Link text; Destination | /#voices |
| Links & buttons | Visit chapters | `light_home_action_feature_chapters` | Link text; Destination | /#chapters |
| Links & buttons | Learn more | `light_home_action_feature_principles` | Link text; Destination | /#principles |
| Links & buttons | View acknowledgements | `light_home_action_feature_acknowledgements` | Link text; Destination | /#acknowledgements |
| Links & buttons | See it in practice | `light_home_action_institute_practice` | Link text; Destination | /#institute |
| Links & buttons | Explore the five principles | `light_home_action_institute_principles` | Link text; Destination | /#institute |
| Links & buttons | Explore the acknowledgements | `light_home_action_institute_acknowledgements` | Link text; Destination | /#institute |
| Links & buttons | Explore YourOS | `light_home_action_youros` | Link text; Destination | /#youros |
| Links & buttons | Sign in | `light_home_action_login` | Link text; Destination | /#profile |
| Links & buttons | IOBS in one page | `light_home_action_onepage` | Link text; Destination | /#footer |
| Links & buttons | Partners | `light_home_action_partners` | Link text; Destination | /#footer |
| Links & buttons | A conversation? | `light_home_action_contact` | Link text; Destination | /#footer |
| Links & buttons | Legal | `light_home_action_legal` | Link text; Destination | /#footer |
| Links & buttons | Back to the ocean ↑ | `light_home_action_top` | Link text; Destination | /#footer |
| Photography | Institute · About | `light_home_image_institute_introduction` | Image description (alt text); Caption / photo credit; Image | /#institute |
| Photography | Institute · What makes success beautiful | `light_home_image_institute_approach` | Image description (alt text); Caption / photo credit; Image | /#institute |
| Photography | Institute · Team | `light_home_image_institute_team` | Image description (alt text); Caption / photo credit; Image | /#institute |
| Photography | Institute · An invitation | `light_home_image_institute_invitation` | Image description (alt text); Caption / photo credit; Image | /#institute |
| Photography | Five principles | `light_home_image_principles` | Image description (alt text); Caption / photo credit; Image | /#principles |
| Photography | Seven rays | `light_home_image_rays` | Image description (alt text); Caption / photo credit; Image | /#rays |
| Photography | YourOS | `light_home_image_youros` | Image description (alt text); Caption / photo credit; Image | /#youros |
| Navigation & footer | BEAU · menu label | `light_home_nav_beau` | Menu label | /#b1-title |
| Navigation & footer | Acknowledgement · menu label | `light_home_nav_acknowledgement` | Menu label | /#b1-title |

## Retired source files

- src/components/awards/AwardMethodSections.tsx
- src/components/institute/BeautifulSuccessFilmOverlay.tsx
- src/components/institute/BeautifulSuccessIntro.tsx
- src/components/institute/ChaptersSection.tsx
- src/components/ScrollHero.tsx
- src/pages/HomePreviewPage.tsx
- src/pages/LightHomePage.tsx

## Featured introduction media

The four introduction headings now share the layout in the supplied mockup. Voices, chapters and acknowledgements have a single feature selection each, saved immediately from their editors. Each selection is one award_site_content row (homepage_feature_voices, homepage_feature_chapters or homepage_feature_acknowledgements) in English; the existing unique content_key/locale constraint guarantees a single selection without changing publication status. These records are excluded from the raw copy editor. Featured media resolves through approved public voice/acknowledgement feeds and active chapters; selecting an item never publishes it. Unpublishing or deleting the selected item removes the thumbnail.

The Principles image uses the existing Supabase uploader and light_home_image_principles record. A previously null image uses the supplied Principles Cube; saving an empty image URL deliberately removes it. Captions, alt text, visibility and private draft previews remain connected. The four link labels and destinations are registered editable action blocks. No new schema migration is required. The optional rerunnable seed now includes these four new action defaults; normal CMS saves also create them.

The feature-browser regression covers all three editors, selection replacement, persistence after reload, save rejection, public eligibility and responsive featured introductions. Source uploads remain intact; reviewed MEA/DuBois handovers use face-safe crops, while unreviewed photos preserve their full composition.

## Collection introductions only

Voices, chapters and acknowledgements now render only their CMS introduction, featured image and collection link on the homepage. Their former rails, videos, company narratives, chapter details and secondary collection actions are removed from the homepage. The full public pages and their records remain intact. Featured image links stay available even when no image is selected.

Eight unused homepage blocks (collection-card copy, old collection actions and the standalone Chapters image) are retained in the read-only archive rather than offered as disconnected homepage fields. The current editor exposes 68 blocks and 178 fields. Shared acknowledgement admin-card previews retain their existing copy. No database rows were deleted and no SQL was applied.

## Principles introduction only

The homepage Principles section now contains only its introduction, cube image and Learn more link. The five complete principles, long readings, research and CMS edits remain on /principles. Their editor entries are grouped as Principles page, and the actual-page draft iframe and View this area link now target /principles. The Principles page renders each reading heading and body, so these editable fields remain connected. No stored copy was removed.

## Seven Rays and editorial sizing

Seven Rays now uses the same featured introduction with the existing light_home_image_rays upload slot. Its More information action opens /principles#rays, where all seven complete CMS readings remain editable and visible. The former homepage ray strip and its old secondary action are removed. Ray records are grouped under Principles page with working live page previews.

The desktop homepage content maximum changes from 1080px to 972px (10% narrower), with 10% tighter section spacing. Mobile retains readable full width. Featured media uses larger equal square canvases, alternating left/right; the Voices portrait and overlay retain their original 1126:1397 proportions within the square. Reviewed acknowledgement crops retain faces; other replacements preserve their full composition. The image uploader and captions remain connected. No SQL required for these layout changes.

## Space, Institute, account and partner update — 16 December

Section labels and main headings now share the hero gutter. Institute cards are compact, with About, What makes success beautiful, Team and An invitation, each backed by a CMS image slot. Closed cards expose only Read more. Full readings and related actions are inside that disclosure. The invitation adds the editable chapter invitation and has exactly two actions: the acknowledgement or submission path selected in nomination settings, and joining/opening a chapter. Team links to the existing public directory; no people or biographies were invented.

BEAU and profile sections are removed from the homepage; their routes and data remain intact. Navigation is an explicit seven-item list, with acknowledgement and BEAU linking to standalone pages. The logo strip owns the sole profile trigger, reusing the existing permission-aware account subnavigation. Founding partner logos use the existing homepage_sections records and founding role, excluding other partner roles. Removed homepage fields are archived, not deleted. All new content and image slots save using the existing CMS and Storage permissions; SQL remains manual and is not required for normal CMS saves.

The existing live About title still requires the manual content update in 20261216153000_compact_homepage_titles.sql. The authenticated Safari CMS session remained at Loading administration, so no UI title save was claimed. The SQL changes only the previous default short labels; the stored long body and custom wording remain untouched. No SQL was executed. New Team, image and invitation blocks are available immediately through registry defaults and persist normally on Save.


## Homepage experience update · 16 December 2026

The canonical homepage now presents the approved narrative, four visible Institute readings, recognition, a Festival poster and programme, planned milestones, alternating collection introductions, YourOS, a closing invitation and the existing partner groups. Long readings and collection pages remain intact.

- The Festival is explicitly planned for September 2027 at Dubai World Trade Centre. Three CMS programme records cover the exhibition, show and exclusive awards gala. Both original logo artworks have independent image upload, alt text and credit fields.
- Six milestone records expose year, title, status, full details, visibility and numeric position. The homepage and `/1p` read the same records; the introduction is shared too. CMS mini previews and private actual-page previews remain available.
- Section ordering uses `experience_order_*` records in the existing content table. The new narrative order is the default until an editor saves an order. Existing saved heading copy is not overwritten. Internal ordering records are excluded from the generic text editor. No schema change or production SQL execution is required.
- Optional manual seed: `supabase/migrations/20261215160000_current_homepage_cms.sql`. It only inserts missing keys and preserves existing text and visibility. Normal CMS saves create new records as needed.
- All 228 editable fields across 85 registered blocks have rendered consumers. Browser checks cover draft previews, failed saves, upload staging, publication, section order, shared milestone edits, featured media and responsive layouts. The onepager retains a one-screen layout at ten tested sizes and a single white A4 portrait print page.
