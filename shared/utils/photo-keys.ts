/**
 * One photo's value of a key kept outside its own JSON, such as its places in
 * `places-photos/<id>.json` (the Places plugin's `PLACESPHOTOS.json`): the photo's ID and the
 * value under the key.
 */
export interface PhotoKeyEntry {
  id: number;
  [key: string]: unknown;
}

/**
 * entries, photo entries, each with its value of key from files (such as `places` from
 * `PLACESPHOTOS.json`), for code that reads it off the photo. A photo with no file gets `empty`: an
 * empty list, or null for a key of one value such as `customLens`.
 *
 * > Frontend analogy: a join on the photo's ID, like a selector that adds a slice keyed by ID back
 * onto each record.
 */
export function withPhotoKey<T extends { id?: number | null }>(
  entries: readonly T[],
  files: readonly PhotoKeyEntry[],
  key: string,
  empty: unknown = [],
): T[] {
  const byPhoto = new Map(files.map((file) => [file.id, file[key]]));
  return entries.map((entry) => ({ ...entry, [key]: byPhoto.get(entry.id ?? -1) ?? empty }));
}
