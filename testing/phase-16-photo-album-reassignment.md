# Phase 16: photo album reassignment

Status: **owner-tested and complete (2026-12-20)**. Existing photos can be assigned to an existing album, a newly created album, or no album directly from the owner dashboard.

| ID | Test | Expected result |
| --- | --- | --- |
| P16-01 | In `/admin`, select an existing album for a published photo. | A confirmation appears and the selected album persists after refreshing the dashboard. |
| P16-02 | Refresh the public homepage and select that album filter. | The reassigned published photo appears in that album. |
| P16-03 | Create a new album, then assign an existing photo to it. | The new album is available in the photo’s Album menu and public gallery filter. |
| P16-04 | Select **No album** for a photo, then refresh `/admin` and the public homepage. | The photo remains in All albums but not in its previous album. |
| P16-05 | Repeat the reassignment on a draft. | The draft’s assignment persists in `/admin`, but it remains absent from the public gallery until published. |
| P16-06 | Test the Album selector with keyboard controls. | The selector is labeled, usable, and saves the change. |

Assignments update immediately and do not modify the underlying uploaded image file.
