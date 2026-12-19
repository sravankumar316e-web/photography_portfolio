# Photography Portfolio

A dark, editorial photography portfolio prototype. It currently runs as a static site with browser-local editing; it is **not yet a production CMS**.

## Run locally

Open `index.html` through a local development server such as VS Code Live Server. Browser `file://` mode is not suitable for future API, authentication, or module work.

## Project layout

```text
.
├── index.html          # Public structure and current prototype behaviour
├── styles/tokens.css   # Shared palette, typography, and motion values
├── scripts/data.js     # Seed gallery records
├── docs/ARCHITECTURE.md
└── .gitignore
```

The existing prototype remains functional while being separated. The next refactor moves remaining inline styles and interaction code into purpose-specific files without changing the design.

## Current limitations

- Edit mode has no login and saves only in the current browser.
- Uploaded images live in `localStorage`, not cloud storage.
- The contact form is a visual demo; it does not send email.
- Seed gallery items are generated placeholders, not real photographs.

## Production direction

Recommended stack: React + Vite, Supabase (PostgreSQL, Auth, Storage), and Vercel. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Git workflow

The repository uses the `main` branch. Do not commit `.env` files or real keys. Use a future `.env.example` with placeholders only.
