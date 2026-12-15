# IOBS onepager and homepage photography

`/` now uses the approved `/b1` design. `/b1` stays available as an alias. `/b` is retained as an older preview, with no further work. `/1p` is linked from the homepage footer and contains the Institute definition, five shifts, seven rays and four Chapter roles. Content density changes with both viewport width and height; accessibility zoom can scroll instead of clipping. Print / PDF opens the browser print dialog; Email opens the visitor's mail app with a link, not an attachment.

## Manual database step

Run `supabase/migrations/20261215120000_homepage_image_slots.sql` in the Supabase SQL Editor. It creates a public image bucket with admin-only uploads and eight empty English content slots. It does not overwrite existing images or copy. The final SELECTs verify the bucket and eight slots. No database changes were applied by the agent.

## Uploading images

Go to `/admin/content/site-copy?section=homepage_images` (Website Content → Homepage · Images). Slots are labelled Institute introduction, approach, invitation, Principles, Rays, Chapters, YourOS and BEAU. Open a slot, upload JPG/PNG/WebP/AVIF up to 12 MB, add an image description and optional caption/photo credit, then Save content. Blank or inactive slots stay hidden. Photography preserves the original composition rather than cropping people. Removing an image clears its page reference but retains its storage file. Existing acknowledgement, chapter and voice images keep their own editors.

## Validation

Typecheck and production build; targeted lint (one pre-existing dependency warning in the content editor). Chromium viewport checks: 1440×900, 1366×768, 1920×1080, 390×844, 375×667, 320×568, 768×1024, 1024×768, 540×720, 720×540 and 844×390. All retain five principles, seven rays and four Chapter links without vertical or horizontal overflow at default text size. PDF page count is checked separately. No physical iPad, Surface Duo or Safari verification.

`node tests/homepage-images-security.mjs` verifies migration idempotence, eight slots, public read/admin insert, and write guards against broad legacy policies. Database checks are local PGlite; browser CMS checks use mocked responses and do not upload production files.

The nominations CMS explicitly uses forest text on its light surface, overriding legacy pale award text for headings, summaries and controls. Filled actions use white on dark green.

## Editing acknowledgement submissions

`/admin/content/acknowledgements` supports company name, website, preview, full description, ray, all five principle answers and photo upload/replacement/removal or a photo URL. Uploads are staged locally until Save submission; Cancel leaves the record unchanged. Camera photos up to 20 MB are resized proportionally to at most 2400 pixels and 3 MB for the existing acknowledgement bucket. Original files on the administrator's device are untouched. Saving preserves publication status, owner, creation time, votes and legacy IDs; visibility remains a separate action. The existing public gallery and homepage read the same image URL. Gallery and full-story photos use contain so handover scenes stay intact.

The manual SQL also adds a narrowly scoped admin upload policy for the existing acknowledgement image bucket, independent of nomination mode. Without it, existing member upload rules allow uploads under the administrator's own prefix while acknowledgement mode is active. No actual submissions or photos were changed during QA.

## Toner-friendly portrait print edition

The print stylesheet uses white paper, black text and a grayscale logo, even with browser background graphics enabled. A dedicated A4 portrait composition puts the definition first, all five shifts in aligned full-width rows, and the rays/Chapter model in two columns below. Screen layouts retain their own styling. Decorative sun artwork and interface controls are omitted; links remain clickable in PDF. Chromium PDFs from desktop, phone and landscape viewports are one A4 portrait page with all content and 12 link annotations. Rasterized desktop and phone PDFs match exactly and contain zero coloured pixels. Visually inspected the final rendered page for clipping and overlap.
