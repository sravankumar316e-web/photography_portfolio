# Phase 1: mobile navigation and accessibility

Status: **owner testing completed** on desktop and mobile. The owner confirmed the mobile gallery viewer works after exiting Edit Mode. Individual case results and browser details have not been recorded, so this does not constitute a full accessibility audit.

The initial report that tapping a photo did not open the viewer (P1-05) was resolved by exiting Edit Mode. The current prototype intentionally disables opening photos while Edit Mode is active.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P1-01 | At desktop width, load the page and follow each navigation link. | The corresponding section is reached, navigation remains readable, and the mobile menu button is hidden. |
| P1-02 | At 375 px width, open and close the menu using its button. | Links appear and disappear; the button remains usable without covering the page. |
| P1-03 | Open the mobile menu, select each section link, then repeat and press Escape. | Selection navigates to the section and closes the menu; Escape closes it. |
| P1-04 | Test widths immediately below and above 900 px and 600 px; rotate a phone-sized viewport. | Layout changes without horizontal overflow, clipped controls, or inaccessible content. Note any overlaps. |
| P1-05 | At phone width, inspect gallery cards without hovering. | Titles and categories are visible, and clicking a photo opens its viewer. |
| P1-06 | Click each contact form label and tab through the inputs. Submit with required fields empty, then use an invalid email. | Labels focus their inputs; the browser indicates required fields and invalid email. Do not treat the simulated success as delivery. |
| P1-07 | Inspect email, phone and Instagram link destinations without sending a message or calling. | Links use the displayed sample values. Record discrepancies; actual business details have not yet been supplied or verified. |
| P1-08 | Enable reduced motion in the operating system/browser and reload. | Decorative transitions and animations are substantially reduced. |
| P1-09 | Navigate by keyboard and use a screen reader if available. Check focus visibility, menu button state, gallery and dialogs. | Record inaccessible controls or focus problems as failures. Gallery keyboard activation and dialog focus management are known outstanding work. |
| P1-10 | Inspect muted copy and controls on dark surfaces, including orange and grey text. | Text is readable; use a contrast checker for a formal accessibility result. The color change alone is not a conformance test. |
