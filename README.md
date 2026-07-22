# Lead Finder — Phase 1 Scaffold

This is Phase 1 of a phased build. It contains:

- Full PostgreSQL schema (`backend/migrations/001_init_schema.sql`) covering
  users, searches, businesses, lead_scores, saved_leads, notes, exports,
  outreach_messages, activity_logs — with PKs, FKs, indexes, and constraints.
- A `pg`-based connection pool (`backend/src/config/db.js`) using only
  parameterized queries (no string-concatenated SQL, no other DB engine).
- A migration runner (`backend/scripts/migrate.js`).
- `.env.example` with the exact variables needed — just `DATABASE_URL`.

## To run this part

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your PostgreSQL connection string into DATABASE_URL
npm run migrate
```

That will create every table in your database.

## Phase 2 — Backend (done)

Full Express API, layered as controllers → services → repositories, all
PostgreSQL access via parameterized queries in `src/config/db.js` (no
string-concatenated SQL anywhere).

**Pipeline:** `POST /api/search` → geocode city with Nominatim → discover
businesses with Overpass (mapped from your 40+ category list to OSM tags in
`src/utils/categoryTags.js`) → enrich each site (mobile-friendly check,
Google Play / App Store link detection) → score 0–100 with reasons
(`src/services/scoringService.js`) → upsert businesses + scores in one
transaction → return ranked results.

**Endpoints** (all under `/api`, JWT-protected except `/auth/*`):
- `POST /auth/register`, `POST /auth/login`
- `POST /search`, `GET /search/recent`, `GET /search/:searchId/results` (filters, sort, pagination)
- `GET /business/:id`
- `POST /save`, `GET /save`, `PATCH /save/:id/status`, `DELETE /save/:id`, `POST/GET /save/:id/notes`
- `POST /export` (csv/xlsx/pdf/json), `GET /export/history`
- `GET /dashboard`
- `POST /outreach` (email/linkedin/whatsapp/call_script/follow_up_email), `GET /outreach/:businessId`

Security: Helmet, CORS restricted to `FRONTEND_URL`, global + search-specific
rate limiting, Zod validation on every input, bcrypt password hashing, JWT
auth, parameterized queries throughout.

### Run it

```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm run migrate
npm run dev             # starts on http://localhost:4000
```

Quick check: `curl http://localhost:4000/api/health`

## Phase 3 — Frontend (done)

React 18 + Vite + Tailwind, React Router, React Query, Axios, Framer Motion,
Lucide icons — as specified.

**Design:** a data-tool aesthetic (not a marketing template) — ink/near-black
neutrals with a signal-amber accent used specifically for the lead score
(the "signal" you're scanning for), Space Grotesk for headings, Inter for
body, JetBrains Mono for scores/data. The signature element is the circular
**SignalGauge** — a radar-style ring around every lead score, color-coded by
tier (teal = Excellent, amber = High/Medium, coral = Low).

**Pages:** Login/Register → Search (location, radius slider, 40+ category
picker, filters) → Results (sortable, paginated, filterable cards, CSV/Excel/
PDF/JSON export) → Lead Details (digital presence checklist, scoring reasons,
estimated opportunity, 5-channel outreach generator) → Dashboard (totals, top
industries, recent searches, export history) → Saved Leads (status pipeline:
New → Contacted → Interested → Meeting Scheduled → Proposal Sent → Closed
Won/Lost, with delete). Dark/light mode toggle persists to localStorage.
Loading skeletons on results, empty states throughout.

### Run it

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:4000/api
npm run dev             # http://localhost:5173
```

**Note:** this sandbox has no network access, so `npm install`/`vite build`
couldn't be run here to verify the build — the code was written and reviewed
carefully, but please run `npm install && npm run dev` on your machine and
let me know if anything breaks so I can fix it immediately.

## Next phase (not yet built)

- **Phase 4 — Docs & deployment**: API reference doc, installation guide,
  production deployment guide, seed script for demo data.

Say "continue" for Phase 4.
