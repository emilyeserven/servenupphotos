import type { Photo } from "@servenup/shared/utils/photos";
import { tally } from "@servenup/shared/utils/stat-groups";
import { cameraOf } from "@servenup/shared/utils/stats-gear";

/** The headline numbers at the top of the Numbers page. */
export interface StatTotals {
  photos: number;
  cameras: number;
  countries: number;
  regions: number;
  cities: number;
  years: number;
}

/** The headline numbers for the top of the Numbers page: how many photos, and how many of each. */
export function statTotals(list: Photo[]): StatTotals {
  return {
    photos: list.length,
    cameras: tally(list, cameraOf).size,
    countries: tally(list, (photo) => photo.country).size,
    regions: tally(list, (photo) => photo.state).size,
    cities: tally(list, (photo) => photo.city).size,
    years: tally(list, (photo) => String(photo.takenAt.getFullYear())).size,
  };
}
