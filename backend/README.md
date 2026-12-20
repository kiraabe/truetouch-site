# TrueTouch backend

Small Express API for the new website. It reads the same Postgres database the admin writes to, turns stored file names into URLs on the file server, and accepts the contact form.

```
Website ──► this API (/api/*) ──► Postgres (shared with admin)
   │                                 ▲
   └── images / CVs ──► Admin /uploads (file server)
```

## Quick start

```bash
npm install
cp .env.example .env      # fill DATABASE_URL and FILE_SERVER_URL
npm run check-db          # read-only: DB reachable? tables/columns present? file server reachable?
npm run dev               # or: npm start
npm test                  # runs against a mocked DB, no real data touched
```

## Environment

| Variable | Required | Meaning |
|---|---|---|
| `DATABASE_URL` | yes | Same database as the admin |
| `FILE_SERVER_URL` | yes | Public URL of the admin app (no trailing slash). `VITE_FILE_SERVER_URL` is also accepted |
| `PORT`, `NODE_ENV` | no | Default `5000`, `development` |
| `CORS_ORIGIN` | for a separate frontend | Comma-separated site origins. Empty = open in dev, closed in production |
| `ADMIN_API_URL` | no | Admin API base **including `/api`**. Makes contact messages trigger the admin's live notification |
| `SERVE_FRONTEND_DIR` | no | e.g. `./dist` to serve the built template from this same server |
| `EXPOSE_CANDIDATE_CV` | no | `false` hides `cv_url` on candidate detail (default `true`) |
| `COUNT_BLOG_VIEWS` | no | `false` stops incrementing `blogs.view_count` (default `true`) |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`, `DB_POOL_MAX` | no | TLS on for remote hosts by default, certificate verification off unless set to `true` |
| `TRUST_PROXY` | on Render | `1` so rate limiting sees real visitor IPs |
| `IMAGE_MODE` | no | `proxy` makes file server links (`image_url`, `avatar_url`, `profile_picture_url`) point at `/api/proxy-file`. Unset = direct file server links |
| `PUBLIC_API_URL` | with `IMAGE_MODE=proxy` in production | Public backend origin, no trailing slash, prefixed to proxied links. Leave empty in development so links stay relative and go through the site's `/api` proxy |

If your `DATABASE_URL` ends in `?sslmode=require`, the `pg` driver may override the TLS options above. Remove that suffix if you hit certificate errors.

## Endpoints

Collections return `{ data: [...], total, limit, offset }` (testimonials: `{ data, total }`). Errors return `{ error }`.

| Method & path | Notes |
|---|---|
| `GET /health` | DB ping |
| `GET /api/blogs?limit=10&offset=0` | Published posts only |
| `GET /api/blogs/latest?limit=3` | Same shape |
| `GET /api/blogs/:idOrSlug` | Adds `content` (raw HTML/Markdown from the admin editor, **sanitize before rendering**), `author.bio`, `pull_quote`, `previous_post_slug`, `next_post_slug`, `view_count` |
| `GET /api/testimonials` | Active only, ordered by `display_order` |
| `POST /api/contact-us` | Body `{ name \| username, email, phone?, subject, message }`. Optional hidden honeypot field `website`. Limited to 10 per hour per IP |
| `GET /api/candidates?limit=&offset=&q=&profession=&location=&country=&religion=` | Optional module, see below |
| `GET /api/candidates/filter-options` | Optional module |
| `GET /api/candidates/:uuid` | Optional module |
| `GET /api/proxy-file?url=` (alias `/api/proxy-image`) | Streams a file from the file server only, images and PDFs only |

Blog list item: `{ id, slug, title, title_am, excerpt, image_url, author: { name, role, avatar_url }, published_at, reading_time, tags }`
Testimonial: `{ id, client_name, company_name, designation, rating, text, avatar_url }`
Candidate: `{ id, full_name, profession, location, preferred_work_country, religion, nationality, gender, age, status, skills[], skill_level, profile_picture_url }` (detail adds `marital_status, education_level, languages[], city, country, cv_url`)

## How file URLs are built (`lib/fileUrl.js`)

| Stored in DB | Result |
|---|---|
| `1716-pic.jpg` (candidate photo) | `{FILE}/uploads/candidates/profile_pictures/1716-pic.jpg` |
| `1716-cv.pdf` (candidate CV) | `{FILE}/uploads/candidates/cvs/1716-cv.pdf` |
| `blogs/1716-cover.jpg` | `{FILE}/uploads/blogs/1716-cover.jpg` |
| `testimonials/1716-a.png` | `{FILE}/uploads/testimonials/1716-a.png` |
| `/uploads/...` | `{FILE}/uploads/...` |
| `https://...` | unchanged (Builder.io CDN links are dropped) |

The frontend never has to know about the file server: it just uses the `*_url` fields.

## Contact form flow

1. If `ADMIN_API_URL` is set, the message is forwarded to the admin's `POST /api/contact-us`, so the admin creates its notifications **and** pushes its live event.
2. If that is unset or unreachable, it is inserted directly: one `contact_us` row plus one `notifications` row per active admin, in a transaction. The only thing missing is the live push; admins see it on their next refresh.

## Deploying (Render)

Build command `npm install`, start command `npm start`, and set the variables above (`TRUST_PROXY=1`, `NODE_ENV=production`). If the frontend is a separate site, set `CORS_ORIGIN` to its URL.
