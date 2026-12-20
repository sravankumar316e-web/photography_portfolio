# Phase 6: replace a saved photo

Status: **owner testing completed**. Individual case results and browser details were not recorded.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P6-01 | In Edit Mode, open the edit icon on a saved photo. Choose a different valid image under Replace image and select Save. | A preview appears; the new image replaces the old one, while title, category and position remain unchanged. |
| P6-02 | Refresh, leave Edit Mode, and open the replaced photo. | The replacement remains visible in the gallery and viewer, with the same title and category. |
| P6-03 | Choose a replacement and then Cancel or press Escape. Refresh. | The original image and details remain unchanged. |
| P6-04 | Try an unsupported file and a file over 15 MB. | The selection is rejected; no replacement is saved. The existing image is retained. |
| P6-05 | Edit only the title or category without choosing an image; save and refresh. | The text changes persist and the image remains unchanged. |
| P6-06 | Replace a default placeholder, then refresh and filter by its category. | The uploaded image stays in the placeholder's position and category. |
| P6-07 | Repeat replacement on a phone and test keyboard navigation in the dialog. | File selection, preview, save, cancel, and focus handling remain usable. |
| P6-08 | Retest photo add, delete and ordering. | Existing workflows continue to work. |

Replacing a photo changes the browser-local portfolio copy. It does not modify or delete the original file on your computer, and it is not cloud storage.
