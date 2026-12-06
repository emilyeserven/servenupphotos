import type { TripLinesMap, TripMapFeature } from "#utils/trip-lines-map";
import { RIDE_COLOR } from "@servenup/portfolio/src/utils/map-legend";

/** Which kinds of trip line the map draws, for its key, as only what it's drawing now. */
export interface LineItems {
  /** Whether a day's walk is drawn. */
  walk: boolean;
  /**
   * The colors of the transit lines a hop rode, at most a few, in the order first drawn; RIDE_COLOR
   * for a line with no color of its own.
   */
  rides: string[];
  /** Whether a hop with no transit line picked is drawn, dashed. */
  hop: boolean;
  /** Whether a drive is drawn, as a solid light blue line. */
  drive: boolean;
  /** Whether a Trip's ferry is drawn, in teal dots. */
  ferry: boolean;
  /** Whether a Trip's flight is drawn, as a dashed pink arc. */
  flight: boolean;
  /** Whether a trip line's area is shaded. */
  area: boolean;
}

/** How many transit line colors the key's sample shows. */
const MAX_RIDES = 4;

function isLine(feature: TripMapFeature): boolean {
  return feature.properties.feature === undefined;
}

/** A function that tells whether a feature is a line travelled by mode. */
function isMode(mode: string) {
  return (feature: TripMapFeature) => isLine(feature) && feature.properties.mode === mode;
}

/** The modes drawn in a style of their own, rather than as a ride or a dashed hop. */
const OWN_STYLE = new Set(["walk", "car", "ferry", "flight"]);

/** Whether the feature is a hop by train, subway, bus or transit: a line with no style of its own. */
function isRide(feature: TripMapFeature): boolean {
  return isLine(feature) && !OWN_STYLE.has(feature.properties.mode ?? "");
}

/**
 * A hop's transit line color (RIDE_COLOR for a line with none), or undefined for a walk, a hop
 * without a line, or no line at all.
 */
function rideColor(feature: TripMapFeature): string | undefined {
  if (!isRide(feature)) return undefined;
  const { colour, line } = feature.properties;
  return colour ?? (line ? RIDE_COLOR : undefined);
}

function isHop(feature: TripMapFeature): boolean {
  return isRide(feature) && rideColor(feature) === undefined;
}

/** The distinct transit line colors of the hops, up to MAX_RIDES. */
function rideColors(features: TripMapFeature[]): string[] {
  const colors = new Set(features.map(rideColor).filter((color) => color !== undefined));
  return [...colors].slice(0, MAX_RIDES);
}

/**
 * Which kinds of trip line the map draws, and whether a line's area is shaded; none while they're
 * off or not loaded. Whether they're in view doesn't matter.
 */
export function lineItems(trips: TripLinesMap | undefined): LineItems {
  const features = trips?.features ?? [];
  return {
    walk: features.some(isMode("walk")),
    rides: rideColors(features),
    hop: features.some(isHop),
    drive: features.some(isMode("car")),
    ferry: features.some(isMode("ferry")),
    flight: features.some(isMode("flight")),
    area: features.some((f) => f.properties.feature === "fence"),
  };
}
