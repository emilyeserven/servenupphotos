import type { SocialPhoto } from "@/queries/publish";
import { isCasual } from "@/utils/drafts";
import { currentData } from "@/utils/social-schedule";

/** How many days in a row from today should have an Instagram post scheduled on the site, at least. */
export const INSTAGRAM_DAYS_WANTED = 7;

/** One of the problems the Needs Attention card looks for in the photo files. */
export type PhotoProblem = "noGps" | "noColors" | "noPlaces" | "untagged" | "noGenres" | "noAlbums";

/** How soon a problem should be fixed, which the card sorts its rows by. */
export type Urgency = "high" | "medium" | "low";

/** The most days left to schedule on Instagram that are only medium urgency; more are high. */
const INSTAGRAM_MEDIUM_MOST = 4;

/** How urgent a hand-marked trip line out of date with its day's photos is: the map draws it wrong. */
export const TRIP_LINES_URGENCY: Urgency = "high";

/** Each photo problem's urgency. */
export const URGENCY: Record<PhotoProblem, Urgency> = {
  noGps: "high",
  noColors: "high",
  noPlaces: "medium",
  untagged: "low",
  noGenres: "low",
  noAlbums: "low",
};

/** The photos with one problem: how many there are, and the first one's path. */
export interface ProblemCount {
  problem: PhotoProblem;
  count: number;
  /** The first such photo's path, by path, for a link that opens it. */
  first: string;
}

type PhotoData = Record<string, unknown>;

/** Whether the field is missing or an empty list. */
function isEmptyList(data: PhotoData, field: string): boolean {
  const value = data[field];
  return !Array.isArray(value) || value.length === 0;
}

function isText(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

/** Whether the photo is marked as having no GPS position on purpose, such as a studio photo. */
export function isMarkedNoGps(data: PhotoData): boolean {
  return data.noGps === true;
}

/** Whether the photo has its own GPS position: a custom one written on the Photo page, or its EXIF one. */
export function hasOwnGps(data: PhotoData): boolean {
  return isText(data.customGpsPosition) || isText(data.gpsPosition);
}

/** Whether the photo has no GPS position of its own and isn't marked as going without one. */
function hasNoGps(data: PhotoData): boolean {
  return !hasOwnGps(data) && !isMarkedNoGps(data);
}

/**
 * Whether no place row has an ID, as Bulk Places counts a photo without places. A photo without GPS
 * is counted in that row instead, as the more serious problem, and one marked as going without GPS
 * is left out.
 */
function hasNoPlaces(data: PhotoData): boolean {
  return !hasPlace(data) && hasOwnGps(data);
}

/** Whether one of the photo's place rows has an ID, so it's in a saved place. */
export function hasPlace(data: PhotoData): boolean {
  const places = Array.isArray(data.places) ? data.places : [];
  return places.some((row) => typeof (row as { id?: unknown } | null)?.id === "string");
}

/** Whether the colors are missing, or were saved before `peakChroma`, as Update Data › Colors reads them. */
function hasNoColors(data: PhotoData): boolean {
  const colors = data.colors as { peakChroma?: unknown } | null | undefined;
  return colors?.peakChroma === undefined;
}

/** Each problem's test of a photo's JSON, most urgent first, in the order the card lists them. */
const TESTS: Record<PhotoProblem, (data: PhotoData) => boolean> = {
  noGps: hasNoGps,
  noColors: hasNoColors,
  noPlaces: hasNoPlaces,
  untagged: (data) => isEmptyList(data, "tags"),
  noGenres: (data) => isEmptyList(data, "genres"),
  noAlbums: (data) => isEmptyList(data, "albums"),
};

/**
 * Every photo file as the next Commit will have it, by path, without the removed ones or casual
 * photos, which only show with their place on a Trip page and need none of the rest.
 */
function currentPhotos(photos: SocialPhoto[], changed: Map<string, unknown>) {
  return photos
    .map((photo) => ({ path: photo.path, data: currentData(photo, changed) as PhotoData | null }))
    .filter((photo): photo is { path: string; data: PhotoData } => photo.data !== null)
    .filter((photo) => !isCasual(photo.data))
    .toSorted((a, b) => a.path.localeCompare(b.path, "en"));
}

/**
 * The problems at least one photo file has, with how many photos have each, counting the changes
 * not committed yet (changed, by path), as the pages that fix them count them. Photos an LLM found
 * no place for (noPlaceFound, by path) aren't counted as without a place, as Bulk Places leaves
 * them out.
 */
export function photoProblems(
  photos: SocialPhoto[],
  changed: Map<string, unknown>,
  noPlaceFound: ReadonlySet<string> = new Set(),
): ProblemCount[] {
  const current = currentPhotos(photos, changed);
  return Object.entries(TESTS).flatMap(([problem, test]) => {
    const found = current.filter(
      (photo) => test(photo.data) && !(problem === "noPlaces" && noPlaceFound.has(photo.path)),
    );
    const [first] = found;
    if (!first) return [];
    return [{ problem: problem as PhotoProblem, count: found.length, first: first.path }];
  });
}

/** How many more days need an Instagram post scheduled to reach INSTAGRAM_DAYS_WANTED; 0 when they have one. */
export function instagramShortBy(daysLeft: number): number {
  return Math.max(0, INSTAGRAM_DAYS_WANTED - daysLeft);
}

/**
 * How urgent it is that short days still need an Instagram post scheduled: medium for 4 or fewer,
 * high for more (the whole week when nothing is scheduled today).
 */
export function instagramUrgency(short: number): Urgency {
  return short > INSTAGRAM_MEDIUM_MOST ? "high" : "medium";
}
