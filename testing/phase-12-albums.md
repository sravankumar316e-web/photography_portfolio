# Phase 12: browser-local albums

Status: owner-tested and complete (2026-12-20). Albums and assignments are stored only in this browser, not in the cloud. Use disposable photos and albums for testing.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P12-01 | Enter Edit Mode, select New album, enter a name. Refresh. | The album is available in the Album dropdown after refresh. New albums have no photos until assigned. |
| P12-02 | With an album selected, add a disposable photo. Refresh, choose All albums and then the new album. | The photo is assigned to the selected album and appears in both views. |
| P12-03 | Edit an existing photo and assign it to an album. Refresh and filter by that album. | The photo, title and other details persist and appear in the selected album. Each photo has at most one album. |
| P12-04 | Select an album and a category. Open a photo and navigate in the viewer. | Both filters apply; count and viewer sequence include only matching photos. An empty combination shows a message. |
| P12-05 | Rename an album and refresh. | The new name remains, and existing photo assignments are retained. Duplicate or blank names are rejected. |
| P12-06 | Delete a disposable album and cancel the confirmation, then delete and confirm. Refresh. | Cancel keeps it. Confirm removes the album, but its photos remain in All albums with no album assigned. |
| P12-07 | Reorder matching photos while an album and category are selected. Switch back to All albums and refresh. | The reordered photos persist; photos outside the current filter retain their slots. |
| P12-08 | Exit Edit Mode, choose albums and navigate on desktop and mobile. | Album-management buttons disappear, but visitors using this browser can browse its albums. Filters and viewer continue to work. |
| P12-09 | Open a previously saved portfolio from before albums existed. | Existing photos, descriptions and order remain unchanged and appear under All albums. |
| P12-10 | Try the album controls with keyboard, and verify photo addition, replacement, deletion and viewer swipe still work. | Controls remain usable and existing workflows continue working. |

Album data is scoped to the current browser profile and site origin. A visitor on another device will not see these albums until cloud storage and a shared backend are added.
