import type { CombinedData } from "#queries/photos";
import { type CombinedPhoto, currentListedPhotos, currentLists } from "#utils/group-photos";
import { labelsOf, readEntries } from "#utils/smart-album-photos";
import type { Photo } from "@servenup/shared/utils/photos";
import { matchesRules, type SmartRules } from "@servenup/shared/utils/smart-albums";
import type { TimelineLabel } from "@servenup/shared/utils/timeline-labels";

/**
 * The photos a Smart Album's rules are tried on: ALLPHOTOS.json as the portfolio reads it, with
 * only the albums each photo lists itself, the entry each one is, and the timeline labels.
 */
export interface RulePhotos {
  photos: Photo[];
  entries: Map<number, CombinedPhoto>;
  labels: TimelineLabel[];
}

/** The photos to try a Smart Album's rules on; undefined until ALLPHOTOS.json is read. */
export function rulePhotos(data: CombinedData | undefined): RulePhotos | undefined {
  const current = data && currentListedPhotos(data);
  if (!data || !current) return undefined;
  const labels = labelsOf(currentLists(data));
  const { photos, ids } = readEntries(current.photos, [], labels);
  const entries = new Map(ids.map((id, index) => [id, current.photos[index] as CombinedPhoto]));
  return { photos, entries, labels };
}

/** The entries whose photos match the rules, in ALLPHOTOS.json's order. */
export function entriesMatching(
  { photos, entries, labels }: RulePhotos,
  rules: SmartRules,
): CombinedPhoto[] {
  return photos
    .filter((photo) => matchesRules(photo, rules, labels))
    .flatMap((photo) => entryOf(entries, photo.id));
}

/** The entry with the ID, as a list of one, or none. */
function entryOf(entries: Map<number, CombinedPhoto>, id: number): CombinedPhoto[] {
  const entry = entries.get(id);
  return entry ? [entry] : [];
}
