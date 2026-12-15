import { cn } from "#utils/utils";

/**
 * The classes for a popup on a map, so it matches the page's theme. MapLibre styles its popups
 * white, so the box and its tip under the anchor take the theme's popover colors. Its CSS isn't in a layer, so it
 * beats Tailwind's utilities unless they're important. An outline, which MapLibre doesn't set, sets
 * the box apart from the map.
 */
export const MAP_POPUP = cn(
  // Above a pin brought to the front.
  "z-2",
  "text-popover-foreground",
  "[&_.maplibregl-popup-content]:outline [&_.maplibregl-popup-content]:outline-black/20 dark:[&_.maplibregl-popup-content]:outline-white/25",
  "[&_.maplibregl-popup-content]:bg-popover!",
  "[&_.maplibregl-popup-tip]:border-t-popover!",
  "[&_.maplibregl-popup-close-button:hover]:bg-accent!",
);
