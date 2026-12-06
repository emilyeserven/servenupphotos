/**
 * A group whose file lists its photos, such as a photographic genre: its ID and the IDs of the
 * photos in it.
 */
export interface ListingGroup {
  id: string;
  /** The IDs of its photos; missing for a group with none. */
  photos?: readonly number[];
}

/**
 * Each photo's groups, from groups whose files list their photos (such as `genres/ALLGENRES.json`):
 * photo ID → the IDs of the groups that list it, in the groups' order. A photo no group lists isn't
 * in the map.
 *
 * > Frontend analogy: it inverts a one-to-many join, like turning playlists that list their songs
 * into each song's playlists.
 */
export function membersByPhoto(groups: readonly ListingGroup[]): Map<number, string[]> {
  const out = new Map<number, string[]>();
  for (const group of groups) {
    for (const photo of group.photos ?? []) {
      const ids = out.get(photo) ?? [];
      if (!ids.includes(group.id)) out.set(photo, [...ids, group.id]);
    }
  }
  return out;
}

/**
 * entries, photo entries, each with its groups from groups under key (such as `genres`), for code
 * that reads a photo's groups off the photo. A photo no group lists gets an empty list.
 */
export function withGroupMembers<T extends { id?: number | null }>(
  entries: readonly T[],
  groups: readonly ListingGroup[],
  key: string,
): T[] {
  const members = membersByPhoto(groups);
  return entries.map((entry) => ({ ...entry, [key]: members.get(entry.id ?? -1) ?? [] }));
}
