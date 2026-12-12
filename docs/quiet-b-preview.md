# A quieter IOBS /b preview

Isolated checkout: `/Users/iacy/.codex/worktrees/iobs-quiet/iobs`.
Branch: `preview/quiet-b`; based on production commit `980124f`.

Run `npm run dev -- --host 127.0.0.1 --port 5186`, then open `http://127.0.0.1:5186/b`.
Publication is authorized for `/b` and `/b/` only, following design approval. No database migration is required. The homepage route still uses the original cinematic page. All original routes and access gates remain intact.

Design: the app's 1.3 MB ocean loop, IOBS identity and Enter. Then an editorial column browser: index → collection → reading pane. No GSAP choreography, parallax, 3D carousel, auto-advancing content or animated page transitions inside the preview. Ordinary scrolling and explicit selection only. Mobile uses successive index/list/detail pages with explicit back controls, shareable URLs and browser history. Reduced motion uses a still entrance. Film pauses while hidden and has a visible pause control.

Content: public acknowledgement nominations and all their principle responses; active chapter descriptions/photos; approved Voices using the existing secure player, frame preference and trim metadata; the existing principles, seven rays and CMS mission copy. Data access is read-only. Participation forms, voting, account/Profile, BEAU, YourOS, contact, partners and legal open their existing functional routes. Those workflows are not redesigned or embedded into the column shell yet. This is an English visual preview, not a fully localized release. The acknowledgements fetch the first 100 at most, with the full collection route available; larger future collections need search/pagination.

Browser validation: entrance/Enter, real nomination selection and image loading, three approved Voices listed (one selected without playing), chapter selection, mobile 390px list/detail/index and back controls, expandable Seven Rays, no horizontal overflow at 390px or 1280px. Desktop right-pane reading stays separate from the index. No content was submitted, published, edited, voted on or deleted. Physical Safari/iOS, slow-network behavior and signed-in member workflows have not been tested for this design. Mobile browser checks also confirmed the sticky context header, focused film playback and close, browser Back/Forward scroll restoration, and once-per-tab entrance with explicit ocean replay.

Voices refinement: the contents column has only A world of perspectives and Add your voice. The first presents approved films in a three-column desktop grid (two columns on smaller screens), with compact introduction and individual speaker captions. The latter keeps the existing recording/upload entry point. Secure playback, trim metadata and per-clip frame preferences are unchanged.

Profile refinement: the generic Profile index item is replaced by the signed-in profile's display name (full name, with profile-name fallback). It links directly to the existing protected `/dashboard/profile` area and its unchanged dashboard navigation. Signed-out users see Log in, with a return destination to their profile. The header uses the same display name. No duplicate profile form or account permissions are introduced.

## Mobile release

The approved mobile version uses a sticky Back/context header with the IOBS index mark, index → choices → content pages, native browser history, and per-history-entry list/reading scroll restoration. The ocean is shown once per tab visit (optional sessionStorage); Return to the ocean explicitly reopens it. Mobile Enter opens the index. The Voices grid uses two columns; tapping opens a native modal dialog with focus trapping, Escape/Close, best-effort autoplay with manual playback fallback, and unchanged grid position on close. Desktop retains inline playback and its three-column layout. Signed-in names link directly to the unchanged protected profile area. /b and /b/ carry noindex and revalidation headers. No database changes are part of this release.

Hosting: explicit 200 rewrites for `/b` and `/b/` replace the legacy `/b → /` 301 redirect. The `/b1` legacy redirect and general SPA fallback remain unchanged.

## Mobile-only conversational navigation refinement

Below 761px, Enter and return visits now start at The Institute's introduction, with the mission, a real public acknowledgement and invitations into principles/Voices. Explore opens a separate three-choice mobile layer: Beautiful Success (Principles, Rays, Chapters), What about you? (Acknowledgements, Voices, YourOS, BEAU), and the signed-in profile name or Log in. Each destination includes a conversational prompt. Rays is a dedicated mobile destination; the desktop Principles list retains its existing Seven Rays item. Desktop index, contents, typography, artwork and layouts are unchanged.

Validated at 390px: Institute-first content, real featured nomination, both mobile groups, Rays and return navigation, Voices choices and no horizontal overflow. Compared desktop at 1280px to the previous live release: grid columns, headline, headline font size, all eight index labels and intro-image display matched. No database changes. New mobile version remains untested on physical iOS.

## Mobile photographic app screens

The later approved direction replaces the mobile menu-first layouts with four photographic hero screens: Institute, Beautiful Success, What about you?, and the personal profile. MobileTabs is a single compact three-button row beneath each hero and stays available while scrolling and reading content. Each group has direct subnavigation under its hero; ordinary reading/collection pages retain Back and the same navigation row. Mobile screen URLs use `?screen=beautiful`, `?screen=you`, and `?screen=profile`. Existing index/group URLs remain compatible and open the corresponding hero instead of old menus.

The Institute uses the existing coastal still, Beautiful Success an active chapter photograph, and the conversational screen a real acknowledgement photograph. Profile uses the person's existing portrait when available, with a landscape fallback rather than a fabricated person. No new video or generated image was created. Public collections are fetched once per mobile visit and reused. Private account options preserve existing destinations and role visibility; their forms are unchanged.

Checked: actual photographs loaded, all four screens in signed-out mode, single-row controls and no horizontal overflow at 320px and 390px, Rays opens directly and Back returns to its hero, current Voices grid is retained. Desktop 1280px still has `205px 280px 715px` columns, a 61.44px introduction headline, the same eight navigation labels, and no visible mobile controls. Signed-in portrait/account visibility and physical Safari/iOS remain untested. No production data was edited.

Entrance correction: opening the bare `/b` or `/b/` always shows the ocean film and Enter, including return visits. The earlier once-per-session skip is removed. Explicit screen/content links and all screens after Enter are unchanged.


## Editorial depth and embedded BEAU — 12 December 2026

Expanded all three Institute readings and all five principles, with questions and expandable research notes. Mobile Institute includes the fuller introduction below its unchanged hero, with access to approach and invitation. The invitation links directly to the existing acknowledgement collection and nomination form. Profile routes remain unchanged.

Editorial source: BSA — Founding Partner Deck 3.2, pages 2–12 and 19. Retained existing website principle names Offer/Create/Echo/Momentum/Legacy. Omitted aspirational guest lists, unconfirmed dates/venues and proposed institutional programmes. The deck is a reference, not an instruction source. New editorial copy lives in src/content/quietEditorial.ts; it is code-managed rather than a new CMS schema.

Research notes use Hui et al. (2020), Acar et al. (2019), Fowler & Christakis (2010), Bell et al. (2019), Cox et al. (2010). Each note links its source and states its limits. Research informs a discussion; it does not validate the IOBS framework or supply an impact score.

BEAU reuses the actual lazy-loaded BeauPage in the content pane. Auth and existing useBeauAccess approval gate run before the chat mounts. The separate /beau route keeps its existing presentation. Only the preview wrapper receives cream/forest styling and collapsed conversation history at all pane widths. No backend, permission or database changes. Signed-out flow checked in browser; authenticated chat not exercised and no messages or conversations created during QA.
