# Pitwall — F1 Race Analysis

An unofficial Formula 1 fan companion app with AI-powered post-race reports, standings, and strategy analysis for every Grand Prix.

> **Unofficial fan project.** Not affiliated with Formula 1, the FIA, or any F1 team.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS + custom CSS variables |
| Database | Supabase Postgres |
| Auth | Supabase Auth (email + Google OAuth) |
| Hosting | Vercel Hobby |
| Race data | OpenF1 (free, no key required) |
| AI reports | Cloudflare Workers AI (default) |
| Charts | Recharts |

---

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/your-username/pitwall
cd pitwall
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
3. Then run the seeds:
   ```
   supabase/seeds/001_glossary.sql
   supabase/seeds/002_seasons_teams.sql
   ```
4. In **Authentication → Providers**, enable Google OAuth if desired

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

INTERNAL_JOB_SECRET=your-long-random-secret   # openssl rand -hex 32

AI_PROVIDER=cloudflare
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_API_TOKEN=your-api-token

NEXT_PUBLIC_APP_URL=http://localhost:3000
CURRENT_SEASON=2025
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Architecture

### Report generation pipeline

```
Vercel Cron (daily 08:00 UTC)
  → POST /api/internal/daily-sync   [secret header]
  → finds most recent race without a ready report
  → generateRaceReport()
      1. Fetch raw data from OpenF1
         (meetings, sessions, drivers, results, stints, pits, laps, race_control, weather, championship)
      2. deriveAnalysisPayload()  — compute pace stats, weather summary, incidents
      3. AI provider → generateReport(payload)
         Attempt 1 → validate JSON with Zod
         Attempt 2 (retry) → validate again
         Fallback  → deterministic template from computed data
      4. buildReportJSON()  — assemble final UI-ready report_json
      5. Save to race_reports table (status: ready)
```

### AI provider abstraction

Swap the AI provider by changing `AI_PROVIDER` in `.env.local`:

| Value | Provider |
|---|---|
| `cloudflare` | Cloudflare Workers AI (default, free) |

To add a new provider: implement the `AIProvider` interface in `src/lib/ai/provider.ts` and register it in `src/lib/ai/index.ts`.

### Report fallback

If both AI attempts fail, a deterministic fallback report is generated from the computed race data. It uses real facts (winner, podium, strategy, incidents) but without AI narrative depth. Shown with a subtle `⚡ Auto-generated` badge to logged-in users. Engineered to be rarely needed.

---

## Database

All migrations are in `supabase/migrations/`. Apply in order.

**Key tables:**
- `meetings` — Grand Prix weekends
- `sessions` — individual sessions (FP1, Quali, Race, etc.)
- `race_reports` — generated reports with full `report_json`
- `drivers` / `teams` — reference data synced from OpenF1
- `glossary_terms` — F1 term definitions for hover tooltips
- `user_favorite_drivers` / `user_favorite_teams` — personalisation
- `report_bookmarks` — saved reports per user
- `job_runs` — audit log for scheduled jobs

All user tables have Row Level Security (RLS) — users can only access their own data.

---

## Deployment (Vercel)

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Set all environment variables from `.env.example`
4. Add `INTERNAL_JOB_SECRET` to Vercel environment variables
5. Deploy — `vercel.json` configures the daily cron automatically

The cron runs at **08:00 UTC daily** and generates reports for any completed races that don't have one yet.

### Manual report generation

```bash
curl -X POST https://your-app.vercel.app/api/internal/generate-report \
  -H "x-internal-secret: YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"meetingKey": 1234, "sessionKey": 5678, "seasonYear": 2025, "meetingName": "British Grand Prix"}'
```

---

## Feature overview

| Feature | Status |
|---|---|
| Public landing page | ✅ |
| Email + Google auth | ✅ |
| Onboarding (pick drivers/teams) | ✅ |
| Personalized dashboard | ✅ |
| Driver standings | ✅ |
| Constructor standings | ✅ |
| Season calendar | ✅ |
| Race detail page | ✅ |
| AI race reports | ✅ |
| Report archive with search | ✅ |
| Report share links | ✅ |
| Glossary hover tooltips | ✅ |
| Bookmarks | ✅ |
| Drivers index | ✅ |
| Teams index | ✅ |
| Settings (favourites, theme) | ✅ |
| Light/dark mode | ✅ |
| Mobile responsive | ✅ |
| Deterministic fallback reports | ✅ |

---

## Not in scope (MVP)

- Live timing/telemetry
- Email/push notifications
- Comments or social features
- Payments or subscriptions
- Native mobile app
- F2/F3 support
- Licensed imagery

---

## License

MIT. Pitwall is an unofficial fan project. Formula 1, F1, and related marks are trademarks of Formula One Licensing B.V.
