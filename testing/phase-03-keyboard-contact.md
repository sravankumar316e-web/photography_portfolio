# Phase 3: keyboard navigation and contact feedback

Status: **owner testing completed**. Individual case results and browser details were not recorded.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P3-01 | Exit Edit Mode. Use Tab to reach a gallery photo; press Enter, then repeat with Space. | The focused photo has a visible outline and opens the viewer. |
| P3-02 | In the viewer, use Tab and Shift+Tab repeatedly. Use arrows, then Escape. | Focus stays inside the viewer, arrows change photos, and Escape closes it and returns focus to the photo. |
| P3-03 | Enable Edit Mode; use Tab to reach Add Photo and press Enter. Tab through the dialog and close with Escape. | The dialog opens, focus stays inside, and closing returns focus to Add Photo. |
| P3-04 | Use the edit-info control on a photo. Tab through its dialog, change a title and save. | Controls have readable labels, focus stays within the dialog, and the title saves. |
| P3-05 | Complete the contact form with test data and submit. | A message says it was not sent; entered text remains available. No delivery is claimed. |
| P3-06 | On a phone, open/close the viewer and add-photo dialog; retest gallery filtering. | Existing touch behavior continues to work. |
| P3-07 | Where available, use a screen reader to inspect photo buttons and dialog names. | Controls are announced meaningfully; record any issues. This is not a complete accessibility audit. |
| P3-08 | Exit Edit Mode. Tab between category filters, activate a filter, then press Down. Use all four arrows among photos. | Down enters the filtered grid; arrow keys move focus in the corresponding visual direction. At an edge, focus stays put. |
| P3-09 | While a photo is focused, press Tab and Shift+Tab; repeat after changing filters and with an empty category. | Tab leaves the photo grid for the next focusable page control; Shift+Tab returns toward the filters. An empty category does not trap focus. |
