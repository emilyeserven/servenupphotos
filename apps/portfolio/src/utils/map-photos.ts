import { LngLatBounds } from "maplibre-gl";
import { useMemo } from "react";
import { byCountrySource } from "#utils/map-country-groups";
import type { MapGroup } from "#utils/map-extension";
import { splitGroups } from "#utils/map-groups";
import { keptGroups } from "#utils/map-plugins";
import { filterByVisuals, type VisualSearch } from "#utils/visual-filters";
import { photos } from "@servenup/shared/utils/all-photos";
import { filterPhotos, type PhotoFilters } from "@servenup/shared/utils/photo-filters";
import type { Photo } from "@servenup/shared/utils/photos";

/** A photo with a GPS position, which is all the map can show. */
export type PlacedPhoto = Photo & { latitude: number; longitude: number };

/** Where a photo is on the map, as GeoJSON. */
export interface PhotoPoint {
  type: "Point";
  coordinates: [number, number];
}

/** Every photo with a GPS position, before the filters. */
export const placedPhotos = photos.filter(
  (photo): photo is PlacedPhoto => photo.latitude !== null && photo.longitude !== null,
);

/**
 * Every photo with a GPS position by its ID. The map's source only has the photos the filters
 * leave, so looking its points up here finds only those.
 */
export const placedById = new Map(placedPhotos.map((photo) => [photo.id, photo]));

/** The bounds of every photo, or null without any. */
export function boundsOf(points: PlacedPhoto[]): LngLatBounds | null {
  if (points.length === 0) return null;
  const bounds = new LngLatBounds();
  for (const photo of points) bounds.extend([photo.longitude, photo.latitude]);
  return bounds;
}

/** The photos as the map's GeoJSON source, each point carrying its photo's ID. */
function geoJsonOf(points: PlacedPhoto[]) {
  return {
    type: "FeatureCollection" as const,
    features: points.map((photo) => ({
      type: "Feature" as const,
      geometry: {
        type: "Point",
        coordinates: [photo.longitude, photo.latitude],
      } satisfies PhotoPoint,
      properties: { id: photo.id },
    })),
  };
}

/** One country's photos as the map's source of them, under the source's ID. */
export interface CountrySource {
  id: string;
  geoJson: ReturnType<typeof geoJsonOf>;
}

/** The photos the map shows, the groups plugins keep together, their GeoJSON and their bounds. */
export interface MapPhotos {
  placed: PlacedPhoto[];
  /**
   * The groups switched-on plugins keep together (such as Photo Sets) with at least two photos the
   * filters leave, each always one marker.
   */
  groups: MapGroup[];
  /** The photos not in those groups, which MapLibre clusters. */
  geoJson: ReturnType<typeof geoJsonOf>;
  /** The same photos split by country, which MapLibre groups each on their own when zoomed out. */
  countries: CountrySource[];
  bounds: LngLatBounds | null;
}

/**
 * The photos with a GPS position the filters leave, worked out again only when the filters
 * change, so the map's source isn't reset on every render.
 */
export function useMapPhotos(filters: PhotoFilters & VisualSearch): MapPhotos {
  const key = JSON.stringify(filters);
  return useMemo(() => {
    const parsed = JSON.parse(key) as PhotoFilters & VisualSearch;
    const placed = filterByVisuals(filterPhotos(placedPhotos, parsed), parsed);
    // A kept group's photos stay out of the clustered source, so MapLibre never splits them apart
    // or clusters them with the photos around them.
    const { groups, loose } = splitGroups(placed, keptGroups);
    return {
      placed,
      groups,
      geoJson: geoJsonOf(loose),
      countries: [...byCountrySource(loose)].map(([id, points]) => ({
        id,
        geoJson: geoJsonOf(points),
      })),
      bounds: boundsOf(placed),
    };
  }, [key]);
}
