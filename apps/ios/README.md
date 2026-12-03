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

Physical-device testing, native Arabic localization, an approved app icon and
App Store metadata/privacy disclosures, signing, TestFlight distribution and
release review remain. Push notifications, offline record editing and universal
links are not implemented. Existing backend permissions remain authoritative.

## Verification status

Generic iOS Simulator builds pass with the configured shared backend and preview
web host. The local Device Hub listed an iPhone Duo target, but its live display
connection timed out. Native runtime, folded/unfolded transitions and signed-in
flows therefore remain unverified. Website phone/desktop and Arabic RTL checks
were performed separately.
