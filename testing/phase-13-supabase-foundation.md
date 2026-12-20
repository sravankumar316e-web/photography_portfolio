# Phase 13: Supabase foundation

Status: **ready for owner testing**. This phase replaces the browser-local public gallery shell with React/Vite and adds a database migration. Do not delete the browser-local data until a later migration/import phase is complete.

| ID | Test | Expected result |
| --- | --- | --- |
| P13-01 | Run `npm run dev`, open the displayed local URL. | The sage/lime public portfolio renders with a hero, gallery, About and Contact sections. |
| P13-02 | In the gallery, choose a category and then choose All. | The displayed count and cards update without a page reload. |
| P13-03 | Open a gallery card, then close its dialog. | A larger photo view opens and closes cleanly. Keyboard Escape also closes it in supported browsers. |
| P13-04 | In Supabase SQL Editor, run `supabase/migrations/202612200001_initial_portfolio.sql` once. | `albums`, `photos`, and `admin_users` tables exist; `portfolio-originals` is private and `portfolio-public` is public. |
| P13-05 | In Table Editor, try adding a draft photo using the dashboard, then load the local site. | A draft is not publicly displayed. This confirms the published-only query and RLS policy. |
| P13-06 | Mark a photo published, set `published_at` to the current time, and supply its required fields. | It appears in the gallery after refresh. |

The contact form and authenticated owner dashboard are intentionally not connected in this phase. No secret or service-role key is required by the browser.
