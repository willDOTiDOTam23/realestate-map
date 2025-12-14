# Product requirements

## Summary
Build a small web app that helps affordable housing applicants understand “what’s nearby” for five properties in Denver, CO.

## Map behavior
- Show the five properties from `data/properties.json`.
- Geocode addresses to coordinates at runtime (Nominatim) and cache.
- Fit map bounds to all 5 properties once coordinates are available.
- On selecting a property:
  - Fetch POIs from Overpass for each enabled category (see `data/poi-categories.json`)
  - Display POIs as category-specific layers
  - Show popups for POIs (name, type/category, address if available)

## UI
- Sidebar:
  - Property list (click selects + zooms)
  - Layer toggles for categories
- Map:
  - Property markers always visible
  - POIs show/hide based on toggles
  - Simple legend

## Performance and robustness
- Cache geocodes and POI results (localStorage).
- Handle network/API errors gracefully (non-blocking warnings).
- Keep everything client-side.

## Out of scope (for this version)
- Parcel polygons
- Routing / directions
- Login or persistence beyond localStorage
