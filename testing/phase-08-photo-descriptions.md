# Phase 8: photo descriptions

Status: browser testing required. A description is optional and separate from the title; it appears on the photo on hover and in the viewer, and is also used by screen readers.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P8-01 | In Edit Mode, add a disposable photo with a title and a description of what is visible. Save and refresh. | The photo and title remain visible. Open its edit dialog; the description is retained. |
| P8-02 | Change the description on an existing photo, save, refresh, and reopen its edit dialog. | The updated description is retained, without changing its title, category, image or ordering. |
| P8-03 | Add or edit a photo with the description blank. Open it in the viewer. | The gallery and viewer work normally; the title is used as a fallback description. |
| P8-04 | Replace an image, review or update its description, save and refresh. | The replacement and the chosen description remain saved. |
| P8-05 | If available, use a screen reader to focus the photo and open its viewer. Alternatively, use browser developer tools to inspect the photo image's `alt` attribute. | The description is available to assistive technology; the viewer image uses it as alt text. |
| P8-06 | Enter a description containing `<b>`, quotes and ampersands, save and refresh. | It remains literal text and does not alter the page. |
| P8-07 | Retest filters, image replacement, ordering and keyboard navigation. | Existing behavior continues to work. |
| P8-08 | Hover over a photo with a description, then move the pointer away. Focus it with the keyboard as well. | The description appears in small italic text at the bottom on hover or keyboard focus and disappears afterward. It has no separate background box; the title and category remain visible. |
| P8-09 | Open a photo with a description on desktop and phone. Open a photo without one. | The full description appears beneath the title in the viewer on both devices. No empty description appears for a photo without one. |
| P8-10 | Enter a long description and open the viewer. | The text stays readable and the caption can be scrolled if necessary; controls remain usable. |
| P8-11 | Add a photo and try each description style, size and color. | The preview updates on the selected photo. Description text is regular weight. |
| P8-12 | Save, hover over the photo, refresh, and reopen Edit Photo Info. | The chosen style, size and color persist and match the gallery description. |
| P8-13 | Change the appearance for an existing photo, cancel, then reopen it. Repeat and save. | Cancel leaves the old choices unchanged; Save persists the new choices without changing other photos. |
| P8-14 | Open an older photo without saved style settings and test on desktop and mobile. | It uses small white serif italic text by default. Viewer descriptions keep their standard readable style. |

Descriptions are stored in this browser only. Existing photos without one continue to use their title as a fallback. Write descriptions specific to the image, such as “A cyclist crossing a rain-soaked street at night.”
