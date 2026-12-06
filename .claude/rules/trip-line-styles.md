---
paths:
  - "apps/client-pipeline/src/**"
  - "apps/portfolio/src/**"
  - "plugins/trips/**"
---

# Trip line styles

Every map or sketch of trip lines takes its color, width and dashes from `tripLineStyle` in `@servenup/shared/utils/map-theme` (MapLibre paint via `tripLinePaint`, SVG via `tripLineStroke`), never its own numbers ([Line styles](../../plugins/trips/docs/trip-lines/line-styles.md)).
