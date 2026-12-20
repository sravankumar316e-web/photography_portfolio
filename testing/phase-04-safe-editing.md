# Phase 4: safer editing and uploads

Status: **owner testing completed**. Individual case results and browser details were not recorded. Use a separate browser profile for destructive or storage-failure tests.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P4-01 | Edit text with line breaks and emphasis, save, refresh. Check the hero and skill tags. | Text and supported basic formatting remain readable; skill tags retain their style. |
| P4-02 | Paste formatted text into an editable field, save and refresh. | Pasted content appears as plain text; page layout remains intact. |
| P4-03 | Add a disposable photo with the title `A <b>test</b> & "light"`; save and refresh. Open the photo. | The title appears literally, including the angle brackets, without creating bold text or changing the page. |
| P4-04 | Select a valid image, then replace it with a file over 15 MB or an unsupported image format. | The invalid file is rejected, the old preview is cleared, and Add to Portfolio is disabled until a valid image is selected again. |
| P4-05 | Add valid JPEG, PNG and WebP files; refresh and check each one. | Images and titles persist and remain visible. |
| P4-06 | Open an existing saved portfolio from before this phase. | Photos, text, and basic formatting remain available. Report any missing content before resetting anything. |
| P4-07 | Retest filters, viewer, photo editing, deletion, and keyboard navigation. | Existing interactions continue to work. |

These are browser-side safeguards for the prototype, not production authentication or server-side validation. Advanced styling pasted into editable text is intentionally not retained.
