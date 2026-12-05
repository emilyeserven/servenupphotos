import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "#queries/settings";

/** The title saved in a photo's JSON, trimmed, or undefined without one. */
export function titleOf(data: unknown): string | undefined {
  const title = (data as { title?: unknown } | null | undefined)?.title;
  return typeof title === "string" && title.trim() ? title.trim() : undefined;
}

/**
 * Whether a photo's JSON is a draft when untitled photos are kept as drafts: it has no title, or
 * it's set aside as Undecided (`undecided: true`) whatever its title, so Commit leaves it out of
 * ALLPHOTOS.json and the portfolio doesn't show it. Undefined data (a file that couldn't be read)
 * isn't one.
 */
export function isDraft(data: unknown): boolean {
  return data !== undefined && data !== null && (isSetAside(data) || titleOf(data) === undefined);
}

/** Whether a photo's JSON is marked Undecided: its `undecided` is `true`. */
export function isSetAside(data: unknown): boolean {
  return (data as { undecided?: unknown } | null | undefined)?.undecided === true;
}

/**
 * Whether the photo is a casual photo of a place visited (`"casual": true`), such as the food at a
 * restaurant: it shows only on its day's Trip page, so Commit always leaves it out of ALLPHOTOS.json
 * and the trip lines.
 */
export function isCasual(data: unknown): boolean {
  return (data as { casual?: unknown } | null | undefined)?.casual === true;
}

/** No photo hidden, for callers without a plugin's list. */
const NONE_HIDDEN: ReadonlySet<number> = new Set();

/**
 * Whether a plugin keeps the photo off the portfolio (`hidden`, from `useHiddenPhotos`), such as a
 * photo that lost in a compare group, whose images in R2 may be gone: Commit always leaves it out
 * of ALLPHOTOS.json.
 */
export function isHidden(data: unknown, hidden: ReadonlySet<number>): boolean {
  const id = (data as { id?: unknown } | null | undefined)?.id;
  return typeof id === "number" && hidden.has(id);
}

/**
 * Whether Commit leaves a photo out of ALLPHOTOS.json: a plugin hides it (`hidden`) or it's casual,
 * or it's a draft and untitled photos aren't included.
 */
export function leftOffPortfolio(
  data: unknown,
  includeUntitled = false,
  hidden: ReadonlySet<number> = NONE_HIDDEN,
): boolean {
  return isHidden(data, hidden) || isCasual(data) || (!includeUntitled && isDraft(data));
}

/**
 * Whether the photo is a draft right now, as the Dashboard's drafts card lists them: set aside as
 * Undecided, or untitled while untitled photos are kept as drafts. Photos a plugin hides (such as
 * ones that lost in a compare group) and casual photos are left out, since they're done with.
 */
export function isCurrentDraft(
  data: unknown,
  untitledDrafts: boolean,
  hidden: ReadonlySet<number>,
): boolean {
  if (isHidden(data, hidden) || isCasual(data)) return false;
  return isSetAside(data) || (untitledDrafts && titleOf(data) === undefined);
}

/**
 * Whether untitled photos are kept as drafts, as Settings say (on unless "Keep untitled photos as
 * drafts" is turned off). True until the settings are read, since that's the default.
 */
export function useUntitledDrafts(): boolean {
  const settings = useQuery(settingsQuery);
  return !settings.data?.github.includeUntitled;
}
