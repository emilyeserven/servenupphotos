import type { Liker } from "@servenup/shared/utils/liked-by";

/** No likes: what the Gallery reads while no switched-on plugin keeps any. */
const NO_LIKERS: ReadonlyMap<number, Liker[]> = new Map();

/** Every map's likers of each photo, one map with them all, or the one map as it is when there's one. */
export function mergedLikers(maps: ReadonlyMap<number, Liker[]>[]): ReadonlyMap<number, Liker[]> {
  if (maps.length === 0) return NO_LIKERS;
  if (maps.length === 1) return maps[0] ?? NO_LIKERS;
  const merged = new Map<number, Liker[]>();
  for (const map of maps)
    for (const [photo, likers] of map) merged.set(photo, [...(merged.get(photo) ?? []), ...likers]);
  return merged;
}

/** How many people liked the photo with the ID id, the `id` of its JSON; 0 when it has no numeric ID. */
export function likeCountOf(id: unknown, likers: ReadonlyMap<number, Liker[]>): number {
  return typeof id === "number" ? (likers.get(id)?.length ?? 0) : 0;
}
