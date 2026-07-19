# Meezan Frontend

Next.js (App Router, TypeScript, Tailwind) frontend for the Meezan wrestling
evaluation system. Calls the Meezan backend (FastAPI on Render) for all data
— this app has no backend logic of its own.

## Design direction

Bold/athletic, grounded in wrestling's own visual vernacular rather than
generic "sporty" defaults:
- **Color:** near-black "mat" background; the two accent colors (`red` /
  `blue`) are literally international wrestling's red-corner/blue-corner
  scoring colors, not an arbitrary palette. `gold` marks elite/reference-level
  scores (medal association).
- **Type:** Oswald (condensed display, scoreboard energy) + IBM Plex Sans
  (body) + IBM Plex Mono (data/numbers) + Noto Sans Arabic (for the Arabic
  test labels from the backend's raw_tests.json).
- **Signature element:** the Elite Proximity gauge (`components/EliteProximityRing.tsx`)
  — a speedometer-style arc showing the wrestler's joint atypicality
  percentile (the real Mahalanobis-distance statistic from the analysis).
  Deliberately kept SEPARATE from the per-factor percentile bars rather than
  combined into one chart — the two are different statistics (joint
  multivariate distance vs. per-axis percentile), and visually merging them
  would misrepresent what each one actually shows.

## Methodology safeguards carried into the UI

Skill (Factor_3) is visually separated from the 11 fitness factors
throughout — a distinct gold-bordered card, its own average, its own note
explaining *why* it's separate ("statistically independent in the reference
sample"). The team report ranks fitness and skill on separate sortable
columns rather than one blended "performance" score. Don't merge these back
together when extending the app — it would misrepresent the underlying
analysis.

## Project structure

```
meezan-frontend/
├── app/
│   ├── layout.tsx              # fonts, metadata
│   ├── page.tsx                 # redirect to /login or /dashboard
│   ├── login/page.tsx
│   ├── dashboard/page.tsx       # 3 scoreboard-tile nav cards
│   ├── players/
│   │   ├── page.tsx             # roster list
│   │   ├── add/page.tsx         # individual entry + bulk CSV upload
│   │   └── [playerId]/page.tsx  # individual report (gauge, factor bars, AI report)
│   └── reports/team/page.tsx    # ranking table + AI team report
├── components/
│   ├── EliteProximityRing.tsx   # signature visual
│   ├── FactorBar.tsx
│   ├── TestScoreForm.tsx        # grouped-by-category test input form
│   └── Header.tsx
└── lib/
    ├── api.ts                   # all backend calls
    ├── auth.ts                  # sessionStorage token handling
    ├── useRequireAuth.ts        # route-guard hook
    └── types.ts                 # mirrors the backend's Pydantic schemas
```

## Local setup

```bash
npm install
cp .env.local.example .env.local
# edit .env.local with your real Render backend URL
npm run dev
```

## Deploying to Vercel

1. Push this project to its own GitHub repo (`meezan-frontend`, separate
   from the backend repo).
2. Vercel dashboard → New Project → import that repo. Vercel auto-detects
   Next.js, no build command changes needed.
3. Add the environment variable:
   - `NEXT_PUBLIC_API_URL` = your Render backend URL (e.g.
     `https://meezan-backend-5o79.onrender.com`, no trailing slash)
4. Deploy.
5. **Go back to Render** and update `ALLOWED_ORIGINS` to include your new
   Vercel URL (e.g. `https://meezan.vercel.app`) — the backend's CORS
   config will reject requests from the frontend otherwise.

## Testing status

Verified before handoff:
- `npm install` — clean, and pinned to Next.js/React versions patched
  against **CVE-2025-66478** (a critical RCE in the RSC protocol that
  affected the version I originally pinned — caught and fixed during
  testing, not shipped).
- `npm run build` — compiles cleanly, all 8 routes generate correctly, zero
  TypeScript errors. (The one build failure encountered during development
  was Google Fonts being unreachable from the sandboxed dev environment —
  not a code issue; Vercel's build servers have normal internet access.)
- One remaining moderate-severity advisory (`postcss` XSS-in-stringify-output,
  nested inside Next.js's own bundled dependencies, not our direct
  dependency) — the only fix available is downgrading Next.js to version 9
  (pre-App-Router, would break the entire app), so this is left as an
  accepted, low-relevance risk: it's a build-time-only tool processing our
  own authored CSS, not untrusted input.

NOT yet tested: a real browser render (blocked by the same font-fetch
sandbox limitation) and the actual live API integration against the real
Render backend + real GitHub/Anthropic credentials. Run `npm run dev`
locally with a real `.env.local` to verify those before considering the
frontend fully done.
