import type { SmartAlbum, SmartRules } from "#utils/smart-album-files";
import type { AlbumPicker } from "@servenup/shared/utils/album-pickers";
import {
  CAMERA_FILTER_KEYS,
  filterWithCamera,
  parseCameraFilters,
} from "@servenup/shared/utils/camera-filters";
import {
  COLOR_FILTER_KEYS,
  colorFilterCount,
  filterByColors,
  parseColorFilters,
} from "@servenup/shared/utils/color-search";
import { isoDate } from "@servenup/shared/utils/dates";
import { FILTER_KEYS, filterCount, parseFilters } from "@servenup/shared/utils/photo-filters";
import type { Photo } from "@servenup/shared/utils/photos";
import { findTimelineLabel, type TimelineLabel } from "@servenup/shared/utils/timeline-labels";

/**
 * The rules only a Smart Album has, besides the Grid's filters: a timeline label whose days its
 * photos were taken on, and the first and last days, each written as "2026-09-22".
 */
const DATE_RULE_KEYS = ["label", "from", "to"] as const;

/**
 * Every rule a Smart Album can have, named as the portfolio Grid's URL names its filters: places,
 * album, tag and genre, camera and lens, the setting and time of day sliders, orientation and
 * colors, then the timeline label and the first and last days.
 */
export const SMART_RULE_KEYS: readonly string[] = [
  ...FILTER_KEYS,
  ...CAMERA_FILTER_KEYS,
  ...COLOR_FILTER_KEYS,
  ...DATE_RULE_KEYS,
];

/** The days a photo has to be taken on, each written as "2026-09-22"; an end left out is open. */
interface DayRange {
  from?: string;
  to?: string;
}

/** The text value, or undefined when it's empty or not text. */
function textOf(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** The first, last and timeline label rules in search, leaving out any that are empty. */
function parseDateRules(search: Record<string, unknown>): SmartRules {
  return Object.fromEntries(
    DATE_RULE_KEYS.flatMap((key) => {
      const value = textOf(search[key]);
      return value === undefined ? [] : [[key, value]];
    }),
  );
}

/** The rules a Smart Album could keep from search, leaving out anything that isn't one. */
export function parseSmartRules(search: Record<string, unknown>): SmartRules {
  return {
    ...parseFilters(search),
    ...parseCameraFilters(search),
    ...parseColorFilters(search),
    ...parseDateRules(search),
  };
}

/** How many rules are set: each place, and every other filter once. */
export function ruleCount(rules: SmartRules | null | undefined): number {
  if (!rules) return 0;
  const camera = Object.keys(parseCameraFilters(rules)).length;
  const dates = Object.keys(parseDateRules(rules)).length;
  return (
    filterCount(parseFilters(rules)) + camera + colorFilterCount(parseColorFilters(rules)) + dates
  );
}

/** The later of two days, either of which can be missing. */
function later(a?: string, b?: string): string | undefined {
  return [a, b].filter(Boolean).toSorted().at(-1);
}

/** The earlier of two days, either of which can be missing. */
function earlier(a?: string, b?: string): string | undefined {
  return [a, b].filter(Boolean).toSorted().at(0);
}

/**
 * The days the rules allow: from the later of the first day and the label's start, to the earlier
 * of the last day and the label's end. Undefined when the rules name a label that's gone, which
 * no photo is in.
 */
function dayRange(rules: SmartRules, labels?: TimelineLabel[]): DayRange | undefined {
  const label = labelRange(textOf(rules.label), labels);
  if (!label) return undefined;
  return { from: later(textOf(rules.from), label.from), to: earlier(textOf(rules.to), label.to) };
}

/** The days of the timeline label with the ID, every day when there's no ID, or undefined when it's gone. */
function labelRange(id: string | undefined, labels?: TimelineLabel[]): DayRange | undefined {
  if (id === undefined) return {};
  const label = findTimelineLabel(id, labels);
  return label && { from: label.start, to: label.end };
}

/** Whether the day, written as "2026-09-22", is inside range. */
function inRange(day: string, { from = "", to = "9999-12-31" }: DayRange): boolean {
  return from <= day && day <= to;
}

/** Whether the photo was taken on a day the rules allow, by the clock where it was taken. */
function matchesDays(photo: Photo, rules: SmartRules, labels?: TimelineLabel[]): boolean {
  const range = dayRange(rules, labels);
  return range !== undefined && inRange(isoDate(photo.takenAt), range);
}

/**
 * Whether the photo matches every one of a Smart Album's rules, the way the portfolio Grid's
 * filters would match it, and was taken on the days they allow. `labels` are the timeline labels
 * to look the label rule up in, the portfolio's own when left out.
 */
export function matchesRules(photo: Photo, rules: SmartRules, labels?: TimelineLabel[]): boolean {
  const grid = filterByColors(filterWithCamera([photo], rules), parseColorFilters(rules));
  return grid.length === 1 && matchesDays(photo, rules, labels);
}

/** The photo without the Smart Albums in smartIds in its own albums: only rules put a photo in one. */
function withoutSmart<T extends Photo>(photo: T, smartIds: ReadonlySet<string>): T {
  const albums = photo.albums.filter((id) => !smartIds.has(id));
  return albums.length === photo.albums.length ? photo : { ...photo, albums };
}

/**
 * The photo with the IDs of the Smart Albums in smart whose rules it matches added after its
 * albums, or the photo itself when it's in no new one.
 */
function withMatches<T extends Photo>(photo: T, smart: SmartAlbum[], labels?: TimelineLabel[]): T {
  const ids = smart
    .filter((album) => !photo.albums.includes(album.id))
    .filter((album) => matchesRules(photo, album.rules, labels))
    .map((album) => album.id);
  return ids.length === 0 ? photo : { ...photo, albums: [...photo.albums, ...ids] };
}

/**
 * The photos, each with the IDs of the Smart Albums whose rules it matches added after its own
 * albums, so every view, filter and count sees it in them. A Smart Album is only ever what its
 * rules match: a photo listing one itself isn't in it for that. A rule naming another Smart Album
 * matches that album's photos, so the albums are worked out again until none changes (at most once
 * per Smart Album, plus one); albums whose rules only name each other stay empty.
 */
function withSmartAlbums<T extends Photo>(
  list: T[],
  smart: SmartAlbum[],
  labels?: TimelineLabel[],
): T[] {
  if (smart.length === 0) return list;
  const smartIds = new Set(smart.map((album) => album.id));
  let current = list.map((photo) => withoutSmart(photo, smartIds));
  for (let pass = 0; pass <= smart.length; pass++) {
    const next = current.map((photo) => withMatches(photo, smart, labels));
    if (next.every((photo, index) => photo === current[index])) break;
    current = next;
  }
  return current;
}

/**
 * What the host needs to put the photos in the Smart Albums: their IDs, and a function that puts
 * each photo in the ones whose rules it matches. `labels` are the timeline labels to look the Trip
 * rule up in, the portfolio's own when left out.
 */
export function smartAlbumPicker(smart: SmartAlbum[], labels?: TimelineLabel[]): AlbumPicker {
  return {
    ids: new Set(smart.map((album) => album.id)),
    pick: (photos) => withSmartAlbums(photos, smart, labels),
  };
}
