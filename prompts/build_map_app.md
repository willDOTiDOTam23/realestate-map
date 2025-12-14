You are an autonomous coding agent with full read/write access to this repository.

Task: Generate a working React + Vite + TypeScript application that implements the requirements in `docs/requirements.md`.

Inputs:
- `data/properties.json`
- `data/poi-categories.json`
- `config/app.config.json`
- `docs/data-sources.md`

Hard requirements:
- MapLibre GL JS
- Nominatim geocoding (with throttling and caching)
- Overpass POI fetch (with caching)
- Layer toggles + popups + legend
- Attribution visible

Deliver:
- All necessary source code, configs, and minimal styling
- A README update that includes how to run locally

Stop when `npm run dev` starts successfully and the map works.
