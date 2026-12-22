# Phase 14: owner dashboard and web derivatives

Status: **owner-tested and complete (2026-12-20)**. This stage provides owner-only album and photo metadata management, plus uploads of web-ready public derivatives. It does not accept private camera originals or remove EXIF automatically.

| ID | Test | Expected result |
| --- | --- | --- |
| P14-01 | Visit `/admin` while signed out. | The sign-in screen appears. |
| P14-02 | Sign in using a user not in `admin_users`. | The access-denied screen appears; no dashboard controls are shown. |
| P14-03 | Sign in as the registered owner. | The Portfolio workspace loads and lists albums/photos. |
| P14-04 | Create an album with a new name. | It appears in the Albums list and the photo form’s Album menu. Duplicate names are rejected. |
| P14-05 | Add a small, disposable JPEG/WebP that you have exported for the web without GPS/camera EXIF. Leave the accessible description blank and leave Publish unchecked. | The photo is listed as a draft and is absent from the public portfolio after refresh. |
| P14-06 | Publish that draft, then refresh the public homepage. | The photo appears in its selected category/album filter. Move it back to draft and confirm it disappears after refresh. |
| P14-07 | Attempt a non-image file or a file over 15 MB. | The upload is refused and no photo record is created. |
| P14-08 | Sign out, refresh `/admin`, and revisit the public homepage. | Admin access ends; published photos remain visible publicly. |

The `portfolio-public` bucket is public by design: only upload derivatives intended for anyone to see. Keep camera originals private and out of this form.
