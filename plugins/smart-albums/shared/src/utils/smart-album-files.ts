/**
 * A Smart Album's rules, as its file's `rules` keeps them: each filter by its URL name, with the
 * value the URL gives it, such as `{ "tag": "night", "orientation": "vertical" }`.
 */
export type SmartRules = Record<string, unknown>;

/**
 * One Smart Album's file, `smart-albums/<album ID>.json`, which Commit combines into
 * SMARTALBUMS.json: the album's ID and the rules that pick its photos. The album's own file never
 * holds them.
 */
export interface SmartAlbum {
  /** The album's ID, which is also the file's name. */
  id: string;
  rules: SmartRules;
}

/** Whether value is a plain object, as a Smart Album's rules are. */
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Whether value is a Smart Album's file: an album ID and an object of rules. */
export function isSmartAlbumFile(value: unknown): value is SmartAlbum {
  return isObject(value) && typeof value.id === "string" && isObject(value.rules);
}

/**
 * The Smart Albums among files whose album is in albumIds and that have a rule, leaving out a file
 * left behind by a deleted album.
 */
export function smartAlbumsOf(
  files: readonly SmartAlbum[],
  albumIds: ReadonlySet<string>,
): SmartAlbum[] {
  return files.filter((file) => albumIds.has(file.id) && Object.keys(file.rules).length > 0);
}
