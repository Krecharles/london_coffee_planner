# London Coffee Meetup Planner

A Next.js web app that finds the fairest London coffee spot between two people by ranking candidate areas on balanced public-transport commute times (TfL), then surfacing real cafes near the best areas.

## How it works

1. Enter two London locations (postcodes, stations, or place names).
2. The app geocodes both via **Nominatim** (OpenStreetMap).
3. It generates **candidate meeting areas** from a curated set of well-connected London hubs plus the geographic midpoint.
4. For each candidate, it calls the **TfL Journey Planner** twice (A &rarr; candidate, B &rarr; candidate) to get public-transport durations.
5. Candidates are **ranked by fairness** (low commute-time difference) combined with low total travel time.
6. For top areas, **Overpass API** finds nearby cafes with Google Maps links.

## Tech stack

- **Next.js 15** (App Router) + TypeScript + TailwindCSS v4
- **Lucide React** for icons
- **TfL Journey Planner API** for transit times (free; optional API key)
- **OpenStreetMap** (Nominatim for geocoding, Overpass for cafe search)

## Getting started

```bash
# Install dependencies
npm install

# (Optional) Copy env file and add a TfL API key for higher rate limits
cp .env.local.example .env.local

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Optional: TfL API key

The app works without an API key, but you may hit rate limits. To get a free key:

1. Register at [https://api-portal.tfl.gov.uk/](https://api-portal.tfl.gov.uk/)
2. Copy the key into `.env.local`:
   ```
   TFL_APP_KEY=your_key_here
   ```

## Project structure

```
app/
  page.tsx                  # Main UI (form + results)
  api/
    geocode/route.ts        # Nominatim geocoding proxy
    journey/route.ts        # TfL Journey Planner proxy
    cafes/route.ts          # Overpass cafe search proxy
    plan/route.ts           # Orchestrator: geocode, score, rank, return results
lib/
  types.ts                  # Shared TypeScript types
  osm.ts                    # Nominatim geocode + Overpass cafe search
  tfl.ts                    # TfL Journey Planner client
  candidates.ts             # London hub list + midpoint generation
  scoring.ts                # Fairness scoring and ranking
components/
  LocationInput.tsx          # Autocomplete location input
  ResultCard.tsx             # Ranked result card with journey details
  CafeList.tsx               # Cafe list with map links
  FairnessBadge.tsx          # Fairness indicator badge
  LoadingSkeleton.tsx        # Loading placeholder
```

## Scoring logic

For each candidate with commute times `tA` and `tB`:

- `diff = |tA - tB|` (fairness)
- `total = tA + tB` (efficiency)
- `score = diff * 1.0 + total * 1.0`

Lower score = better. Both factors are weighted equally — it prefers short trips for both people while still penalizing lopsided commutes.

## API notes

- **Nominatim**: 1 req/sec limit; autocomplete is debounced at 400ms.
- **Overpass**: Queries are radius-limited (400m) and capped at 20 results.
- **TfL**: Works without a key but rate-limited. All journey fetches run in parallel.
- All external API calls are routed through Next.js server routes to avoid CORS issues and keep keys server-side.
