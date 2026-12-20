# Photography Portfolio

An editorial photography portfolio prototype with a sage, lime, and warm-white palette. It runs as a static site with browser-local editing; it is **not yet a production CMS**. The prior dark palette is in Git history.

## Run locally

Open `index.html` through a local development server such as VS Code Live Server. Browser `file://` mode is not suitable for future API, authentication, or module work.

## Project layout

```text
.
├── index.html          # Public page structure
├── styles/tokens.css   # Shared palette, typography, and motion values
├── styles/site.css     # Layout, component styles, and responsive rules
├── scripts/data.js     # Seed gallery records
├── scripts/app.js      # Gallery, editing, navigation, and interactions
├── docs/ARCHITECTURE.md
├── testing/             # Phase checklists and test-run template
└── .gitignore
```

The scripts load in order: seed data first, followed by the application. Edit `index.html` for page content, `styles/` for appearance, and `scripts/` for behavior.

## Current limitations

- Edit mode has no login and saves only in the current browser.
- Gallery edits and uploaded images live in this browser's IndexedDB; the About photo uses `localStorage`. Neither is cloud storage, and clearing browser data can remove them. Older localStorage gallery data is read for compatibility.
- The contact form does not send email and tells visitors that online enquiries are not connected.
- Seed gallery items are generated placeholders, not real photographs.
- In Edit Mode, drag a photo onto another to place it before that photo, or use its up/down controls. Filtered ordering rearranges only the matching photos' slots. Changes save to this browser.
- To replace a saved image, open its edit-info button and choose a file under **Replace image**. Saving retains the photo's position and any unchanged title/category.
- Add an optional photo description to give visitors context beyond the title. It appears over a photo on hover or keyboard focus, in the viewer, and is used by screen readers. Choose a gallery description style, size and color per photo; the dialog previews it on the image. Viewer text keeps a consistent style. Existing photos use their title as alternative text when no description is provided.
- In the photo viewer, use the arrows or swipe horizontally on the image to move between photos. The counter follows the currently selected filter.
- In Edit Mode, create, rename and delete browser-local albums above the gallery. Assign a photo to an album when adding or editing it; visitors in the same browser can combine album and category filters. Deleting an album leaves its photos in the portfolio.
- Pasted editable content is plain text; saved text restores only basic formatting. Gallery uploads check file type, size and browser image decoding, but these browser-side checks do not replace server-side validation.
- Text edits show an unsaved indicator and warnings before leaving Edit Mode or refreshing. Save Changes stores them locally; photo changes also save the current text.

## Production direction

Recommended stack: React + Vite, Supabase (PostgreSQL, Auth, Storage), and Vercel. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Testing

Follow the phase checklists in [testing/README.md](testing/README.md) and record results before the next development step or merge.

## Git workflow

Develop on `feature/photography_v1` and open a pull request into `main` for review. Do not commit `.env` files or real keys. Use a future `.env.example` with placeholders only.
