# UX notes (keep it simple)

## Layout
- Left sidebar (fixed width)
  - Title
  - Property list (5 items)
  - Category toggles
  - Optional: “Search radius” control (can skip)
- Main: full-height map

## Interactions
- Clicking a property:
  - Highlights it
  - Zooms to it
  - Loads nearby POIs (only once; cached)
- Clicking a POI:
  - Popup with name + category + address (if present)

## Visual encoding
- Properties: one distinct style (e.g., thicker outline or larger circle)
- POIs: color or icon per category
- Provide a small legend
