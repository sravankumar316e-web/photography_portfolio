# Phase 2: file separation and photo persistence

Status: **owner testing completed**. The owner reported all Phase 2 cases behaved as expected. Individual case results and browser details were not recorded. This phase includes the subsequent IndexedDB storage fix.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P2-01 | Load the page using Live Server. Inspect browser developer tools Console and Network. | Styling, seed gallery and interactions load; no missing CSS/JS files or unexpected errors. |
| P2-02 | Compare desktop and mobile layout with the earlier site. Scroll through all sections. | The dark design, content, spacing and animations remain consistent, apart from intentional phase 1 changes. |
| P2-03 | Select every category filter, then All. | Only matching photos appear, active filter changes, and the count matches visible items. |
| P2-04 | Open a photo in a filtered gallery. Use previous/next, arrow keys, close button, Escape, and backdrop click. | Viewer follows the filtered selection, wraps at ends, and closes with each supported method. |
| P2-05 | Turn edit mode on; edit sample text; press Save Changes; refresh. | Saved text returns in the same browser and origin. Turn edit mode off and verify editing stops. |
| P2-06 | Add a small photo using the file picker. Set title/category, wait for Saved, refresh, and open it. | Actual image, title and category return, including in the lightbox. Owner confirmed this flow for one photo; repeat with another file. |
| P2-07 | Add a different photo by drag and drop; try portrait and landscape images. Refresh. | Preview and saved images appear with their original visible proportions and correct metadata. |
| P2-08 | Edit an uploaded photo's title/category; refresh and filter for its new category. | Updated details persist and filtering follows the new category. |
| P2-09 | Delete a disposable photo, confirm deletion, and refresh. Repeat but cancel the confirmation. | Confirmed deletion persists; cancelling retains the photo. |
| P2-10 | Add a photo between 10 and 15 MB and refresh; then try a file over 15 MB. Cancel the add dialog and try Escape. | The allowed photo saves and reloads; the oversized selection is rejected; closing/cancelling does not add a photo. |
| P2-11 | Change the About photo using a small disposable image and refresh. | About photo remains visible. It is stored separately from gallery photos in localStorage. |
| P2-12 | In a private window or separate profile, add disposable content, then choose Reset All and confirm. Repeat and cancel. | Confirming restores default content after reload; cancelling preserves the test content. This permanently removes local test data. |
| P2-13 | Open the site in another browser/profile or at a different origin. | Edits are absent there: they are local to the original browser/profile/origin. This is expected until cloud storage exists. |
| P2-14 | If testing an existing pre-fix browser profile, reload and inspect previously saved images and text. | Previously stored image data should still appear. An old title whose image was never saved cannot be recovered; re-upload the original. |
| P2-15 | Submit the contact form with valid test values. | Phase 3 changed this behavior: it now reports that the message was not sent. Delivery remains unconnected. |

If browser storage fails or is full, the site should report that saving failed; do not rely on an unsaved photo after refresh. A controlled quota-failure test is optional and should only be done in a disposable profile.
