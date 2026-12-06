import { startOfDay } from "date-fns";
import { byDistance } from "@servenup/portfolio/src/utils/distance-sort";
import {
  type ColorOrder,
  type ColorSort,
  sortPhotos,
  type VividMeasure,
} from "@servenup/shared/utils/color-sort";
import type { Point } from "@servenup/shared/utils/distance";
import type { ColorName } from "@servenup/shared/utils/photo-colors";
import type { Photo } from "@servenup/shared/utils/photos";
import { minuteOfDay } from "@servenup/shared/utils/time-of-day";

/**
 * What the Grid is sorted by: when each photo was taken, either way, when it was added to the
 * portfolio, most recent first, the time of day it was taken, earliest first, how far from a spot
 * it was taken, nearest first, or its color or vividness.
 */
export type GridSort = "newest" | "oldest" | "added" | "time" | "distance" | ColorSort;

/** The Grid's sorts that aren't by color or vividness. */
type DateSort = Exclude<GridSort, ColorSort>;

/** How the Grid's color or vividness sort runs, from the URL with its defaults filled in. */
export interface GridColorSpec {
  order: ColorOrder;
  secondary?: ColorSort;
  secondaryOrder: ColorOrder;
  measure: VividMeasure;
  color?: ColorName;
  /** Where **Distance** measures from. */
  near: Point;
}

/** A photo whose colors are saved, with how vivid they are, which is all the color sorts can place. */
type Colored<T extends Photo> = T & { vividness: number; peakVividness: number };

/** Whether a photo's colors are saved, with how vivid they are. */
function isColored<T extends Photo>(photo: T): photo is Colored<T> {
  return photo.palette.length > 0 && photo.vividness !== null && photo.peakVividness !== null;
}

/**
 * Which way each sort runs when the URL leaves `?order=` out: newest first and most recently added
 * first are descending, and the rest ascending. Oldest first is its own sort, ascending.
 */
export function defaultOrder(sort: GridSort): ColorOrder {
  return sort === "newest" || sort === "added" ? "desc" : "asc";
}

/**
 * The sorts besides color that `?order=` can turn around; newest and oldest first are each other's
 * way round.
 */
const ORDERED_DATE_SORTS: readonly GridSort[] = ["added", "time", "distance"];

/**
 * The `?order=` to keep for a sort that isn't by color: only for Recently Added, Time of Day and
 * Distance, and only when it's the way round from their default.
 */
export function parseDateOrder(sort: GridSort, order: unknown): { order?: ColorOrder } {
  if (!ORDERED_DATE_SORTS.includes(sort)) return {};
  return order === "asc" || order === "desc" ? orderIfNotDefault(sort, order) : {};
}

/** `{ order }` unless it's the sort's default, which the URL leaves out. */
function orderIfNotDefault(sort: GridSort, order: ColorOrder): { order?: ColorOrder } {
  return order === defaultOrder(sort) ? {} : { order };
}

/**
 * The photos, given newest first, most recently added first (or least, ascending), photos added on
 * the same day by when they were taken, newest first, and photos that have no date added after the
 * rest, newest first.
 */
function byAdded<T extends Photo>(newestFirst: T[], order: ColorOrder): T[] {
  const added = newestFirst.filter((photo) => photo.addedAt !== null);
  const sorted = added.toSorted(
    (a, b) => addedDay(b) - addedDay(a) || b.takenAt.getTime() - a.takenAt.getTime(),
  );
  const ordered = order === "asc" ? sorted.toReversed() : sorted;
  return [...ordered, ...newestFirst.filter((photo) => photo.addedAt === null)];
}

/** The start of the day the photo was added, in milliseconds, or 0 when it has no date added. */
function addedDay(photo: Photo): number {
  return photo.addedAt ? startOfDay(photo.addedAt).getTime() : 0;
}

/**
 * The photos, given newest first, by the time of day they were taken, from just after midnight
 * to just before (or the other way round, descending), photos taken at the same minute newest first.
 */
function byTimeOfDay<T extends Photo>(newestFirst: T[], order: ColorOrder): T[] {
  const sign = order === "desc" ? -1 : 1;
  return newestFirst.toSorted((a, b) => sign * (minuteOfDay(a) - minuteOfDay(b)));
}

/** Each sort that isn't by color or vividness, given the photos newest first and how it runs. */
const DATE_SORTS: Record<
  DateSort,
  <T extends Photo>(newestFirst: T[], spec: GridColorSpec) => T[]
> = {
  newest: (newestFirst) => newestFirst,
  oldest: (newestFirst) => newestFirst.toReversed(),
  added: (newestFirst, spec) => byAdded(newestFirst, spec.order),
  time: (newestFirst, spec) => byTimeOfDay(newestFirst, spec.order),
  distance: (newestFirst, spec) => byDistance(newestFirst, spec.order, spec.near),
};

/** Whether the sort is by color or vividness. */
function isColorSort(sort: GridSort): sort is ColorSort {
  return !(sort in DATE_SORTS);
}

/**
 * The photos, given newest first, in the Grid's sort: newest or oldest first, by when they were
 * added, the time of day or the distance from spec's spot, either way as spec's order says, or by color or vividness as spec asks, with photos whose colors
 * aren't saved yet after the rest, newest first.
 */
export function sortGrid<T extends Photo>(
  newestFirst: T[],
  sort: GridSort,
  spec: GridColorSpec,
): T[] {
  if (!isColorSort(sort)) return DATE_SORTS[sort](newestFirst, spec);
  const colored = sortPhotos(newestFirst.filter(isColored), { ...spec, sort });
  return [...colored, ...newestFirst.filter((photo) => !isColored(photo))];
}
