# Architecture and delivery plan

## Current state

`index.html` owns the page markup, `styles/site.css` its layout, and `scripts/app.js` its interaction behaviour. `scripts/data.js` holds seed gallery records and `styles/tokens.css` owns shared visual values. Browser IndexedDB and `localStorage` provide prototype storage, not an admin system or cloud backup.

## Target architecture

```text
Public site + protected admin dashboard (React + Vite)
                         |
                    Supabase Auth
                         |
                 PostgreSQL metadata
                         |
          Supabase Storage + CDN/image transformation
```

Original photos stay private. The public site receives optimized derivatives; records contain title, caption, alt text, album, tags, display order, publication state, and deliberately public EXIF fields.

## Phases

1. Finish static separation; preserve design; add mobile navigation, accessibility fixes, and real public links.
2. Migrate to components/routes with responsive image delivery, albums, and an accessible lightbox.
3. Add Supabase schema, private originals, optimized derivatives, signed uploads, server-side validation, EXIF extraction/stripping, and backups.
4. Build authenticated owner-only admin CRUD with roles, draft/publish, and audit trails.
5. Add secure enquiries, rate limiting/spam prevention, transactional email, SEO, monitoring, staging, custom domain, and HTTPS deployment.

## Launch security requirements

- Server-side authorization for every admin action.
- Server-side validation for file type, dimensions, size, and malware.
- No user-controlled `innerHTML`; render validated text safely.
- Private originals, least-privilege storage rules, signed uploads.
- Rate limiting, environment-managed secrets, backups, and audit logging.

## Theme

Keep the dark identity: use charcoal surfaces, warm off-white text, a restrained orange accent, and image-led album accents. Consider light mode only as an intentionally designed later option.
