# A Little Universe — independent preview
This branch adds a standalone application at /universe/ without replacing the existing root app. The existing live journal remains authoritative. The preview uses a separate local key and explicit copy/restore; no health records are sent to a server. The pure existing engine remains the calculation backend; the new store validates and commits changes, preserves existing entry fields, and exports JSON. No cloud sync, user accounts or server database are introduced. The preview is a native JavaScript/CSS/SVG implementation to avoid dependencies and provide offline operation. A future framework/native-shell decision depends on actual usability and performance tests, not technology for its own sake.

First implementation: five distinct screens, daily check-in and illustrative dial, recorded/estimated calendar, historical logging and notes, insights, searchable and bookmarkable library, companion and garden, palettes, dark mode and reduced motion. The dial is illustrative rather than a medical forecast. Existing rich observations and clinical guidance are not yet fully exposed in this new UI; do not replace the production app until feature parity, accessibility, privacy, migration and real-device acceptance are established. No health-based rewards or forced streaks. Do not merge or deploy without explicit approval.

## Preview review and release gate

The sixth development pass adds a separate PWA manifest, scoped offline caching, a downloadable preview bundle (Package Little Universe preview workflow), paused tracking display, draft preservation for optional observations, future-date logging limits, and local care/reference content. The preview bundle includes only the new application and shared dependencies. Extract it and run `python3 -m http.server 8080` in the extracted folder, then open `http://localhost:8080/universe/`. Use synthetic records during evaluation. No account, cloud sync, or server database is present. Local browser data and ordinary JSON backups are not encrypted. Optional AES-256-GCM encrypted backups are supported; the passphrase cannot be recovered. Browser storage can be cleared by the device or user; keep a private backup.

Release gates:
- CI passes on the exact approved revision, including all original app tests and new preview tests.
- Review actual screenshot and motion artifacts at narrow mobile and desktop widths.
- Verify on physical iOS Safari and Android Chrome, including install, offline relaunch, navigation, touch, reduced motion, contrast, keyboard focus, and backup recovery.
- Symptom help, recorded patterns, clinician text report, non-destructive migration, optional observation history, calendar phase marks and extended references are implemented. Verify them against the original app; optional reflection history, some legacy settings and full historical visualizations remain distinct.
- Verify production coexistence with the root service worker before any same-origin deployment. Preview storage is intentionally independent; never overwrite the original journal or automatically switch the storage key.
- Explicit owner approval required for merge/deployment. A successful package build does not authorize production deployment.


## Acceptance checklist — final visual and parity pass
The decorative chapter world uses original local SVG artwork, two bounded scroll-responsive layers and five ambient petals. Motion is disabled by OS reduced-motion preferences or the app's quiet-motion setting. The artwork is not linked to health states. The calendar restores estimated phase marks when enabled and sufficiently supported by the engine; recorded bleeding remains separate. The range editor can remove flow without deleting other entry fields. Insights restores optional observation history, and Discover restores the reference, glossary and myth sections.

Use the independent package and synthetic journal entries for physical acceptance:
1. iPhone Safari: open the preview served from a secure origin, check 320–430px layouts, gesture dial, date picker, safe areas, system dark mode, home-screen launch, offline relaunch, and back navigation.
2. Android Chrome: repeat installation, navigation, touch and offline checks; verify that keyboard opening does not hide save controls.
3. Accessibility: enable OS reduced motion and app quiet motion independently; check that petals and parallax stop. Test keyboard navigation, screen-reader names, zoom and contrast. Verify interactive controls are not obscured by decorative layers.
4. Data: log synthetic entries, edit/remove flow, review observation history, switch estimates/phases off, export both backup types, reject a wrong encrypted-backup passphrase, restore valid backups, and confirm original data is unchanged.
5. Migration: on a separately controlled same-origin test deployment, verify original journal import conflict precedence, root service-worker coexistence, rollback, and preservation of both keys. Do not test against irreplaceable records.
6. Review actual screenshots and motion on both platforms. Approve or reject the exact commit, documenting discrepancies. Automated Chromium, WebKit and Firefox checks are not physical-device certification.

Release remains gated on owner approval; do not merge or deploy on generic continuation requests. Retain the existing root app until an explicitly approved migration plan is exercised.
