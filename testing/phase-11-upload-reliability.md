# Phase 11: reliable photo uploads

Status: **owner testing completed**. Individual case results and browser details were not recorded.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P11-01 | Add JPEG, PNG and WebP photos under 15 MB using the file picker. Wait for the save, refresh and open them. | Each preview appears; the saved image and its details remain visible after refresh. |
| P11-02 | Add a valid image, then replace the selection with a file over 15 MB or an unsupported type. | The old preview clears, the invalid file is rejected, and Add to Portfolio is disabled until a valid image is selected. |
| P11-03 | Drag an unsupported file onto the Add Photo drop zone, then drag a valid photo. | The unsupported file is rejected and the valid photo previews and saves. |
| P11-04 | Select two different images in quick succession, or select one then close and reopen the dialog. | Only the latest selection can appear; a completed read from an older selection cannot populate the reopened dialog. |
| P11-05 | Try a corrupt file identified as JPEG, PNG or WebP, if available. | It is rejected after the browser fails to decode it and cannot be added. |
| P11-06 | Test saving an image and wait until the dialog closes and “Saved!” appears before refreshing. | The dialog stays open during saving and closes only once the browser confirms the save. |
| P11-07 | In a disposable test profile, simulate a storage failure if technically feasible. | An error appears, the dialog remains open, and the photo is not falsely shown as saved. A subsequent successful retry can save it. |
| P11-08 | Retest existing photo replacement, ordering, filters, descriptions and viewer navigation. | Existing behavior remains intact. |

These client-side checks improve reliability; they are not a substitute for future server-side upload validation. Photos are still stored only in the current browser.
