# Affordable Housing Amenity Map (Denver) — Repo Seed Assets

This repository now contains a working **React + Vite + TypeScript** application that renders
an affordable housing amenity map for five properties in Denver, CO. The app geocodes
addresses with Nominatim, fetches nearby amenities from Overpass, and visualizes everything
with MapLibre GL JS.

## Quick start

```bash
npm install
npm run dev
```

Then open the printed local URL to view the interactive map.

## Features
- MapLibre GL map with property markers and amenity layers
- Live geocoding (with caching + throttling) via OpenStreetMap Nominatim
- Amenity lookups per category via Overpass API (cached in `localStorage`)
- Sidebar with property list, category toggles, legend, and attribution
- Popups for properties and points of interest

## Where the key inputs are
- `data/properties.json` — the five properties
- `data/poi-categories.json` — amenity categories and search radii
- `config/app.config.json` — map defaults, API endpoints, and attribution text
- `CODEX.md` / `CLAUDE.md` — agent instructions + acceptance criteria

## Data sources
See `docs/data-sources.md` for API endpoints, usage notes, and attribution requirements.
