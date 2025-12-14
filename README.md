# Affordable Housing Amenity Map (Denver)

An interactive React + Vite + TypeScript demo that geocodes five affordable housing properties in Denver, shows them on a MapLibre GL map, and overlays nearby amenities from OpenStreetMap's Overpass API with category toggles and popups.

## Getting started

```bash
npm install
npm run dev
```

Then open the dev server URL printed by Vite (typically http://localhost:5173).

## What you'll see
- Five properties from `data/properties.json` geocoded via Nominatim (cached in `localStorage`).
- Basemap from MapLibre using an open demo style.
- Click a property to zoom, highlight, and fetch nearby amenities defined in `data/poi-categories.json` via Overpass (cached with a 7-day TTL).
- Sidebar with property list and amenity layer toggles.
- Popups for properties and POIs plus a simple legend and attribution (see `config/app.config.json`).

## Notes
- All data fetching happens client-side; no API keys are required.
- Requests to Nominatim are throttled and tagged with a descriptive User-Agent (set in `config/app.config.json`).
- If geocoding fails, the map falls back to a Denver-centered view using the configured defaults.

## Key files
- `src/lib/geocode.ts` — Nominatim geocoding with caching and throttling.
- `src/lib/overpass.ts` — Overpass API queries per amenity category with caching.
- `src/components/MapView.tsx` — MapLibre setup, layers, popups, legend, attribution.
- `src/components/Sidebar.tsx` — Property list and amenity toggles.

See `docs/requirements.md` and `CODEX.md` for the original build plan and acceptance criteria.
