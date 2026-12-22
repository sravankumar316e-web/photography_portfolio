# Phase 15: photo lifecycle

Status: **owner-tested and complete (2026-12-20)**. This phase records Storage paths for new public derivatives and provides confirmed deletion from both the gallery metadata and Storage.

| ID | Test | Expected result |
| --- | --- | --- |
| P15-01 | Upload a disposable web derivative after applying migration `202612200004`. | It appears in the owner Photos list with Draft or Published status. |
| P15-02 | Delete the disposable photo and confirm the browser prompt. | The item disappears from the owner dashboard and the public gallery. |
| P15-03 | In Supabase Storage, inspect `portfolio-public`. | The corresponding app-uploaded object is removed. |

Photos uploaded before the migration do not have a recorded Storage path; deleting those photo records may require manual file cleanup in Storage.
