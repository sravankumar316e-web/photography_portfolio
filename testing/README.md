# Testing guide

Use these checklists before moving to the next development step and before reviewing a merge into `main`. These phases describe incremental development steps, not the larger production roadmap in `docs/ARCHITECTURE.md`.

1. [Phase 1: mobile navigation and accessibility](phase-01-mobile-accessibility.md)
2. [Phase 2: file separation and photo persistence](phase-02-refactor-storage.md)
3. [Phase 3: keyboard navigation and contact feedback](phase-03-keyboard-contact.md)
4. [Phase 4: safer editing and uploads](phase-04-safe-editing.md)
5. [Phase 5: photo ordering](phase-05-photo-order.md)
6. [Phase 6: replace a saved photo](phase-06-replace-photo.md)
7. [Phase 7: unsaved text warnings](phase-07-unsaved-text.md)
8. [Phase 8: photo descriptions](phase-08-photo-descriptions.md)
9. [Phase 9: sage theme trial](phase-09-sage-theme.md)
10. [Phase 10: viewer counter and swipe](phase-10-viewer-navigation.md)
11. [Phase 11: reliable photo uploads](phase-11-upload-reliability.md)
12. [Phase 12: browser-local albums](phase-12-albums.md)
13. [Phase 13: Supabase foundation](phase-13-supabase-foundation.md)
14. [Phase 14: owner dashboard and web derivatives](phase-14-owner-dashboard.md)
15. [Phase 15: photo lifecycle](phase-15-photo-lifecycle.md)
16. [Phase 16: photo album reassignment](phase-16-photo-album-reassignment.md)

## Setup

- Start the project using VS Code Live Server and note the full URL, including port. Browser storage is tied to that origin and browser profile; switching `localhost` to `127.0.0.1` or changing ports can show different data.
- Use copies of photos, not your only originals. Have a small JPEG or PNG, a portrait-oriented photo, a photo between 10 and 15 MB, and a file over 15 MB available.
- Use a private window or separate browser profile for destructive tests. **Reset All and clearing browser data erase that browser's portfolio edits and uploads.** Keep original photos and any important text elsewhere first.
- Try a desktop viewport and phone-sized viewports (for example, 375 × 812 and 390 × 844). Repeat important flows in another browser where available.

## Record results

Use the [test run template](test-run-template.md) for each run. Mark a case Pass, Fail, Blocked, or Not run. For failures record the case ID, browser/version, viewport, exact steps, expected and actual results, and a screenshot if useful. Don't mark known limitations as passed just because they behave as currently coded.

## Gate between steps

Run the relevant checklist and a gallery/upload smoke test after each change. Fix or explicitly record failures before proceeding. Before merging, review the complete test run and any unresolved limitations. Automated syntax checks do not replace browser testing.

## Known prototype limitations

- Edit mode is public and browser-local, not a secure admin dashboard. Photos are not uploaded to the cloud and are not shared with other visitors or devices.
- The contact form does not send anything; it informs visitors that online enquiries are not connected.
- Contact details, testimonials, statistics and social destinations are sample content and need the owner's verified details before launch. Editing the displayed contact text does not update the links.
- Keyboard handling has been added to the gallery and dialogs, but still needs browser and assistive-technology testing; this is not a complete accessibility audit.
