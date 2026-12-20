# Phase 5: photo ordering

Status: **owner testing completed**. Individual case results and browser details were not recorded.

| ID | Test and steps | Expected result |
| --- | --- | --- |
| P5-01 | In Edit Mode and All, drag one photo onto another. | The dragged photo moves immediately before the target; the other photos shift along. The target is highlighted while dragging. |
| P5-02 | Refresh, exit Edit Mode, and open the reordered photos in the viewer. | The new order persists in the same browser and the viewer follows it. |
| P5-03 | In Edit Mode, use the up/down buttons on a photo. Use keyboard Tab and Enter or Space as well. | Each button moves the photo one position earlier or later. At the ends, the corresponding button is disabled; focus stays on an available control. |
| P5-04 | Select a category, reorder two photos, and switch back to All. | The filtered photos change order within their existing positions; photos in other categories keep their positions. The order persists after refresh. |
| P5-05 | On a phone, use the up/down buttons to reorder and refresh. | The buttons work with touch and the order persists. Drag support on mobile varies by browser. |
| P5-06 | Exit Edit Mode and try dragging, filtering, opening a photo, and using gallery keyboard navigation. | Editing controls are hidden and public viewing interactions continue to work. |

The gallery uses columns: photos flow down each column before continuing at the top of the next. Ordering and viewer navigation follow that sequence. Reordering saves the current page edits too, as other photo actions do. Storage remains local to this browser.
