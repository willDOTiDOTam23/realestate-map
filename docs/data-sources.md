# Data sources & attribution

## Geocoding
Use OpenStreetMap Nominatim:
- Endpoint: `https://nominatim.openstreetmap.org/search?format=json&q=...&limit=1`
- Requirements:
  - Set a descriptive `User-Agent` header (and/or `Referer`) identifying the application.
  - Be gentle: throttle requests (we only need 5 geocodes).
  - Cache results locally (localStorage) to avoid repeated requests.

## POIs / businesses / amenities
Use Overpass API against OpenStreetMap data:
- Endpoint: `https://overpass-api.de/api/interpreter`
- Query type: `around:<meters>,<lat>,<lon>` with tag filters from `data/poi-categories.json`
- Requirements:
  - Cache results (e.g., 7-day TTL)
  - Handle slow responses/timeouts gracefully

## Basemap tiles / style
Use a public MapLibre-compatible style for a demo. Suggested starter:
- `https://demotiles.maplibre.org/style.json`

For production, replace with a stable tile provider and ensure you meet their terms and attribution requirements.

## Attribution (must be visible in the app)
- `© OpenStreetMap contributors`
- A short note: “Amenity data from OpenStreetMap (Overpass). Geocoding via Nominatim.”
See `config/app.config.json`.
