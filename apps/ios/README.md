# IOBS native companion prototype

SwiftUI app targeting iOS 17 and later. The prototype has native Discover,
Acknowledgements, story detail, Chapters and Account screens. It reads the same
CMS and public RPCs as the website, and signs in with existing Supabase accounts.
Sessions use the Supabase SDK's Apple Keychain storage; passwords are not saved
by the app. Sign-out affects the app's local session.

Compact layouts use one column. Wider layouts use adaptive story/chapter grids
and a split hero, preserving native navigation when the available width changes.
Headings scale with Dynamic Type.

Account links open existing web tools for Work, waivers, inbox, email settings
and administration. These tools still run on the website, and the browser may
require its own sign-in. This prototype does not claim native parity for every
administrative workflow.

## Configure and build

From the repository root, with the web client environment in `.env.local`:

```sh
node scripts/prepare-ios-config.mjs
node scripts/sync-ios-content.mjs
cd apps/ios
xcodegen generate
xcodebuild -project IOBS.xcodeproj -scheme IOBS -configuration Debug \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath build CODE_SIGNING_ALLOWED=NO
```

Alternatively copy `Config.example.xcconfig` to the ignored `Config.local.xcconfig`
and enter the public project host and publishable/anon key. Never use a service
key. To point web links at the review website, set `IOBS_PREVIEW_HOST` when running
the preparation script. No server credentials belong in the repository.

Open `IOBS.xcodeproj` in Xcode and choose the desired installed iPhone simulator.
Package versions are locked in `Package.resolved`. The default content JSON is
generated from the web content source, then overridden by published CMS records.

## Release work remaining

Physical-device testing, native Arabic localization, App Store metadata/privacy
disclosures and release review remain. Video drafts now support local editing;
push notifications and universal links are not implemented. TestFlight signing
and upload status is recorded in the release notes. Existing backend permissions remain authoritative.

## Verification status

Generic iOS Simulator builds pass with the configured shared backend and preview
web host. The local Device Hub listed an iPhone Duo target, but its live display
connection timed out. Native runtime, folded/unfolded transitions and signed-in
flows therefore remain unverified. Website phone/desktop and Arabic RTL checks
were performed separately.

## Native video studio — December 2026

The Create tab records or imports a video up to 60 seconds. Drafts are stored in
protected app-local files and excluded from device backups. On-device Speech
Recognition supplies word times where supported; unavailable/denied recognition
leaves the draft intact and offers a manually editable transcript. Correcting
words preserves times when the word count is unchanged; changing the count
redistributes timing and requires previewing before export.

The studio has three caption fonts, size controls and three highlight palettes.
The current word receives a coloured background. The finished 720×1280 MP4 burns
in captions, frame, brand and speaker name; a separate name thumbnail is generated.
Core Image/software composition avoids a crash in the installed Duo simulator's
Core Animation video compositor. The compact screen stacks preview and editing;
widths of 680 points or more place preview beside the controls and resize without
assuming a particular hinge API.

The speaker is distinct from the uploading account. Self-recordings start with
the profile name and require the account's versioned media release acceptance.
A guest has their own entered name and signs the existing release with PencilKit
for that submission. Changing identity or contribution creates a new submission
and invalidates the previous guest receipt. Uploaded media cannot be overwritten.

Submit uploads privately and queues a server review. Only an approved movie with
valid consent can be published. Account administrators have a native review
screen with evidence/reasons; community films support reporting and contributor
blocking. Withdrawal removes a film from public listings; already issued signed
playback links expire after five minutes. Instagram publishing is not connected.

The Festival tab uses the supplied wordmarks and shows September 2027 / WTC Dubai.
The shared database prepares three programme days (exact dates unset), speakers,
sessions, attendee enrollment, saved sessions, opt-in networking and announcements.
These future participant functions have no active buttons in the preview.

The app backend release SQL is in `docs/releases/2026-12-03-native-studio.sql`.
The media release resource is generated from the existing server legal source by
`node scripts/sync-ios-waiver.mjs`. Review worker setup is documented in
`services/video-review/README.md`; database deployment alone does not run scans.

The iPhone Duo simulator tests verify identity/signature invalidation, upload
locking, word highlight changes, an actual portrait movie export and OCR of the
speaker name on its thumbnail. Test images are in `docs/images/`. Physical camera,
on-device recognition, guest signing and publication still require live device QA.

App Store Connect app: 6842481289, bundle `cc.iobs.companion`, team Y56U8DFD7X.
The App Store name is IOBS Beautiful Success because IOBS was already reserved.
