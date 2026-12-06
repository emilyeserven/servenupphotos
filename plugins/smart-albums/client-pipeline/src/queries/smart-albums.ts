import { mutationOptions } from "@tanstack/react-query";
import { labelsOf } from "#utils/rule-photos";
import { settingEntries, settingMutations } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { del, put } from "@servenup/client-pipeline/src/queries/request";
import { currentLists } from "@servenup/client-pipeline/src/utils/group-photos";
import { albumsOf } from "@servenup/client-pipeline/src/utils/read-entries";
import type { AlbumPicker } from "@servenup/shared/utils/album-pickers";
import {
  isSmartAlbumFile,
  type SmartAlbum,
  type SmartRules,
  smartAlbumsOf,
} from "@servenup/smart-albums-shared/src/utils/smart-album-files";
import { smartAlbumPicker } from "@servenup/smart-albums-shared/src/utils/smart-albums";

/** Every Smart Album's file, as the next Commit will have them: SMARTALBUMS.json with the changes since. */
const smartAlbumFiles = settingEntries("smartalbums", isSmartAlbumFile);

/** The Smart Album file of the album with this ID, or undefined while it picks its photos by hand. */
export function smartAlbumFor(data: CombinedData | undefined, id: string): SmartAlbum | undefined {
  return smartAlbumFiles(data).find((file) => file.id === id);
}

/** Each photo data snapshot's picker, so every page reads the same one. */
const pickerCache = new WeakMap<CombinedData, AlbumPicker>();

/** The picker while the photo data isn't read: no Smart Albums. */
const NO_SMART_ALBUMS = smartAlbumPicker([]);

/**
 * Puts the photos in the Smart Albums whose rules they match, from the albums, Smart Album files
 * and Trips as the next Commit will have them, leaving out a file whose album is gone. The same
 * data gives back the same picker.
 */
export function smartAlbumsPicker(data: CombinedData | undefined): AlbumPicker {
  if (!data) return NO_SMART_ALBUMS;
  const picker = pickerCache.get(data) ?? pickerFor(data);
  pickerCache.set(data, picker);
  return picker;
}

/** The Smart Albums picker of data, worked out afresh. */
function pickerFor(data: CombinedData): AlbumPicker {
  const lists = currentLists(data);
  const albumIds = new Set(albumsOf(lists).map((album) => album.id));
  return smartAlbumPicker(smartAlbumsOf(smartAlbumFiles(data), albumIds), labelsOf(lists));
}

/** The save and removal of a Smart Album's file, whose meta keeps the combined lists in step. */
const { save } = settingMutations<SmartAlbum>("smartalbums", "smart-albums");

/** What saving or removing a Smart Album's rules did; nothing is saved when they were already so. */
interface RulesResult {
  changed: boolean;
}

/** An album's Smart Album rules to save, or null to remove them. */
interface RulesSave {
  id: string;
  rules: SmartRules | null;
}

/**
 * Saves an album's Smart Album rules, making it a Smart Album, or with null removes them, making it
 * an album of chosen photos again, as a change waiting for Commit.
 */
export const setSmartRulesMutation = mutationOptions({
  mutationKey: ["smart-albums", "rules"],
  scope: save.scope,
  meta: save.meta,
  mutationFn: ({ id, rules }: RulesSave) => {
    const url = `/api/smart-albums/${encodeURIComponent(id)}`;
    return rules ? put<RulesResult>(url, { id, rules }) : del<RulesResult>(url);
  },
});
