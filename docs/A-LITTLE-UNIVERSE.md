# A Little Universe — independent preview
This branch adds a standalone application at /universe/ without replacing the existing root app. The existing live journal remains authoritative. The preview uses a separate local key and explicit copy/restore; no health records are sent to a server. The pure existing engine remains the calculation backend; the new store validates and commits changes, preserves existing entry fields, and exports JSON. No cloud sync, user accounts or server database are introduced. The preview is a native JavaScript/CSS/SVG implementation to avoid dependencies and provide offline operation. A future framework/native-shell decision depends on actual usability and performance tests, not technology for its own sake.

First implementation: five distinct screens, daily check-in and illustrative dial, recorded/estimated calendar, historical logging and notes, insights, searchable and bookmarkable library, companion and garden, palettes, dark mode and reduced motion. The dial is illustrative rather than a medical forecast. Existing rich observations and clinical guidance are not yet fully exposed in this new UI; do not replace the production app until feature parity, accessibility, privacy, migration and real-device acceptance are established. No health-based rewards or forced streaks. Do not merge or deploy without explicit approval.

## Preview review and release gate

The sixth development pass adds a separate PWA manifest, scoped offline caching, a downloadable preview bundle (Package Little Universe preview workflow), paused tracking display, draft preservation for optional observations, future-date logging limits, and local care/reference content. The preview bundle includes only the new application and shared dependencies. Extract it and run `python3 -m http.server 8080` in the extracted folder, then open `http://localhost:8080/universe/`. Use synthetic records during evaluation. No account, cloud sync, or server database is present. Local data and JSON backup files are not encrypted. Browser storage can be cleared by the device or user; keep a private backup.

Release gates:
- CI passes on the exact approved revision, including all original app tests and new preview tests.
- Review actual screenshot and motion artifacts at narrow mobile and desktop widths.
- Verify on physical iOS Safari and Android Chrome, including install, offline relaunch, navigation, touch, reduced motion, contrast, keyboard focus, and backup recovery.
- Resolve remaining feature-parity gaps: symptom explanations, comprehensive personal patterns, clinician report, and legacy migration strategy.
- Verify production coexistence with the root service worker before any same-origin deployment. Preview storage is intentionally independent; never overwrite the original journal or automatically switch the storage key.
- Explicit owner approval required for merge/deployment. A successful package build does not authorize production deployment.
