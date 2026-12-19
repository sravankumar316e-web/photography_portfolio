# Phase 7: unsaved text warnings

Status: **owner testing completed**. Individual case results and browser details were not recorded.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P7-01 | Enable Edit Mode and change a text field. | The edit bar shows “Unsaved text changes.” |
| P7-02 | Click the X to leave Edit Mode and cancel the warning. | Edit Mode stays open and the text remains. |
| P7-03 | Click the X again and confirm leaving. Re-enter Edit Mode without refreshing. | The change remains on the page, and the unsaved indicator is still shown. Save Changes preserves it after refresh. |
| P7-04 | Change text and try refreshing; cancel the browser's warning. | The page remains open with the edit intact. Browser wording varies. |
| P7-05 | Click Save Changes, wait for “Saved!”, then refresh. | No unsaved warning appears and the saved text remains. |
| P7-06 | Change text, then add or reorder a disposable photo and wait for “Saved!”. Refresh. | The photo action saves the current text too; the indicator clears and both changes persist. |
| P7-07 | In a disposable browser profile, change text and use Reset All; confirm the reset. | Reset proceeds without an extra unsaved warning and restores defaults. Reset deletes that profile's local portfolio data. |
| P7-08 | Change text, start a save, and make another edit before it finishes if possible. | The newer edit remains marked unsaved until another successful save. |

Browsers control whether and how the refresh/close warning appears; it may not appear in every mobile or forced-close situation. These safeguards do not create a cloud backup.
