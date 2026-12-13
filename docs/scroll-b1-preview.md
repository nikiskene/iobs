# B1 — Another perspective

Local preview built 13 December 2026 on preview/scroll-b1. Route: /b1 and /b1/. Publication explicitly authorized by the user: publish /b1, leaving all other versions unchanged. Existing / and /b route components and styling remain unchanged.

Design revisits the light, ocean-led homepage: existing waves film, original IOBS logo, Cormorant Garamond / DM Sans, cream and forest. A new arrangement of the earlier visual foundation rather than a whole-application rollback.

Vertical order: Institute, Acknowledgements, Principles, Rays, Chapters, Voices, YourOS, BEAU, personal profile. Sideways: three Institute readings, all public acknowledgements, five principles, seven rays, active chapters and all published voices. Native horizontal overflow, arrows, labelled direct selection and a View all index for collections over seven. No vertical-wheel remapping, pinned scene choreography, Three.js or GSAP. Long readings grow naturally. Existing profile and YourOS routes remain functional destinations.

Reuses quiet editorial/research content, public acknowledgement/chapter/voice APIs, framed video player with trims/frame controls, and permission-gated BEAU. Data/media load near their sections. Acknowledgements page in batches of 24 until exhausted; failures expose retry. No database/API/permission changes. Ocean supports pause, reduced motion and static fallback. Anchor stabilization handles lazy content arriving above the requested section, cancelling on user scrolling. Preview has noindex metadata and headers.

Validation: typecheck, targeted ESLint, production build and diff whitespace check pass. Desktop 1280px reviewed visually (ocean, acknowledgement photography, sideways principles). Mobile 390px and 320px checked using browser viewport overrides: no page horizontal overflow; final seventh ray selected; all three current published voice records rendered with media deferred outside view; signed-out BEAU gate shown. CDP resizing timed out; viewport capability worked. Authenticated chat and real-device touch gestures untested. No paid messages, database writes or uploads.


## Compact first layer

Reduced section maximum width from 1440 to 1080px, headline scales, section spacing and media dimensions by about 25%, retaining readable body type and touch targets. Institute panels now show a short statement; principle panels show only their question; rays show their statement; full readings/research and chapter descriptions are behind native disclosure controls. Acknowledgement previews use one brief sentence with full stories retained. Switching panels collapses the previous reading. Typecheck, lint, production build and desktop/390px/320px checks pass; no horizontal document overflow at either mobile width. Only B1 files changed.
