# Instructions for Claude Code

You have access to this repository. Your goal is to generate a working demo web app
(**React + Vite + TypeScript**) that renders an interactive map for the properties in `data/properties.json`
and nearby amenities defined in `data/poi-categories.json`.

## Non-negotiables
- Use **MapLibre GL JS** for the map.
- Do NOT require paid APIs or keys.
- Use **OpenStreetMap** services:
  - **Nominatim** for geocoding (5 addresses only) with caching + gentle throttling.
  - **Overpass API** for POIs/amenities with caching + error handling.
- Include **proper attribution** in the UI per `config/app.config.json`.

## Build plan (do in order)
1. Scaffold app
   - Use Vite React TS template.
   - Add dependencies:
     - `maplibre-gl`
     - `@types/geojson` (if needed)
2. Implement geocoding
   - Read `data/properties.json`
   - Geocode each property address via Nominatim:
     - `https://nominatim.openstreetmap.org/search?format=json&q=...&limit=1`
   - Add a small delay between requests (e.g., 1s) to be respectful.
   - Cache results in `localStorage` (keyed by property id + address string).
   - Output a GeoJSON FeatureCollection in memory for the map.
3. Map view
   - Display a basemap (start with `https://demotiles.maplibre.org/style.json` or another open style).
   - Render properties as a circle layer (or markers) from a GeoJSON source.
   - Fit bounds to all properties once geocoded.
   - Add click interaction:
     - Popup includes property name, address, units, yearBuilt, rentableSf, lotAreaAcres.
4. Amenity/Business POI search
   - When a property is selected (click marker or list item):
     - Fetch POIs around its coordinates using Overpass API.
     - Use category definitions in `data/poi-categories.json`.
     - Convert results to GeoJSON and render as layers per category.
   - Add toggles for categories (checkboxes).
   - Cache Overpass responses in `localStorage` with TTL (e.g., 7 days).
5. UI
   - Simple layout:
     - Map full height
     - Left sidebar with:
       - Property list
       - Category toggles
       - Radius selector (optional, can keep fixed per category)
     - Legend + attribution footer
   - Keep it demo-clean (minimal clutter).
6. Robustness
   - Handle API failures gracefully (show non-blocking warning).
   - If geocoding fails for any property, still load map centered on Denver.
7. Acceptance criteria
   - `npm install && npm run dev` works
   - Map shows 5 property markers
   - Selecting a property loads and displays nearby POIs
   - Category toggles work
   - Popups show expected information
   - Attribution visible

## Coding conventions
- TypeScript everywhere
- Put key logic in:
  - `src/lib/geocode.ts`
  - `src/lib/overpass.ts`
  - `src/lib/geojson.ts`
- UI in:
  - `src/components/MapView.tsx`
  - `src/components/Sidebar.tsx`
  - `src/components/LayerToggles.tsx`

## Deliverables (files to create)
- Standard Vite project files
- `src/` code as above
- Basic styling (CSS) for layout
- No server required; everything client-side
