# Lead Finder

AI-powered lead finder for freelance mobile app developers. Enter a country
+ city, and it discovers local businesses (via OpenStreetMap), scores each
one 0–100 on how likely they are to need a mobile app, and helps you save,
filter, export, and reach out to the best leads.

No Google Maps, no Supabase/Firebase/MongoDB/SQLite/MySQL — PostgreSQL only,
OpenStreetMap (Nominatim + Overpass) only.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, React Query, Axios, Framer Motion, Lucide |
| Backend | Node.js, Express |
| Database | PostgreSQL (`pg`, parameterized queries only) |
| Maps/Location | OpenStreetMap — Nominatim (geocoding) + Overpass (business discovery) |

## Project structure

```
lead-finder/
  backend/     — Express API, PostgreSQL schema/migrations, scoring/outreach/export services
  frontend/    — React + Vite + Tailwind app
  docs/        — API.md, INSTALLATION.md, DEPLOYMENT.md
```

## Getting the code

```bash
git clone https://github.com/hamzailyas24/lead-finder
cd lead-finder
```

## Quick start

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # set DATABASE_URL + JWT_SECRET
npm run migrate
npm run seed                 # optional: demo user + 3 sample leads
npm run dev                  # http://localhost:4000

# 2. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env        # VITE_API_URL, defaults to http://localhost:4000/api
npm run dev                  # http://localhost:5173
```

Sign in with the seeded demo account (`demo@leadfinder.app` / `demo12345`)
or register a new one, then run a search — e.g. Country: `United Arab
Emirates`, City: `Dubai`.

Full setup details and troubleshooting: [`docs/INSTALLATION.md`](docs/INSTALLATION.md).

> **Never commit your `.env` files.** This repo's `.gitignore` already
> excludes them — only `backend/.env.example` and `frontend/.env.example`
> should ever be tracked. If you ever accidentally push a real
> `DATABASE_URL` or `JWT_SECRET`, rotate them immediately (a git history
> rewrite alone is not enough once something's been pushed).

## How it works

`POST /api/search` runs the full pipeline:

1. **Geocode** the city/country with Nominatim → lat/lng
2. **Discover** businesses within your chosen radius via Overpass, across
   any of the 40+ supported categories (`backend/src/utils/categoryTags.js`)
3. **Enrich** each business — checks if the website is mobile-friendly and
   looks for Google Play / App Store links
4. **Score** 0–100 (`backend/src/services/scoringService.js`) based on
   digital presence, rating, review volume, business maturity, and industry
   fit — with a human-readable list of reasons per lead
5. **Persist** everything to PostgreSQL and return ranked results

From there you can filter/sort/paginate results, save leads into a status
pipeline (New → Contacted → Interested → Meeting Scheduled → Proposal Sent
→ Closed Won/Lost), generate outreach messages (email, LinkedIn, WhatsApp,
call script, follow-up), and export to CSV/Excel/PDF/JSON.

## Design

A data-tool aesthetic rather than a marketing template — ink/near-black
neutrals with a signal-amber accent reserved for the lead score itself.
Space Grotesk for headings, Inter for body, JetBrains Mono for scores/data.
The signature element is the circular **SignalGauge** — a radar-style ring
around every score, color-coded by tier (teal = Excellent, amber = High/
Medium, coral = Low).

## Documentation

- [`docs/API.md`](docs/API.md) — full endpoint reference, filters, error codes
- [`docs/INSTALLATION.md`](docs/INSTALLATION.md) — local setup from zero, common pitfalls
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — production deployment, required env vars, scaling notes

## Security

Helmet, CORS restricted to `FRONTEND_URL`, global + search-specific rate
limiting, Zod validation on every input, bcrypt password hashing, JWT auth,
100% parameterized SQL — no string-concatenated queries anywhere.

## Contributing

```bash
git checkout -b feature/your-feature-name
# make changes
git commit -m "Describe your change"
git push origin feature/your-feature-name
# open a pull request
```

## Notes on external services

Nominatim and Overpass's public instances are free but rate-limited/best-
effort — fine for development and moderate use. For heavy production
traffic, consider self-hosting an Overpass instance (see
`docs/DEPLOYMENT.md`).

## License

Add a license of your choice (e.g. MIT) if this repo is public and you want
others to know how they can use the code.