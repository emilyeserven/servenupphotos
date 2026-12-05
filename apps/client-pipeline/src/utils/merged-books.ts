import type { BookRef } from "@servenup/shared/utils/in-book";

/** No books: what the Gallery reads while no switched-on plugin keeps photo books. */
const NO_BOOKS: ReadonlyMap<string, BookRef[]> = new Map();

/** Every map's photo books of each photo file, one map with them all, or the one map as it is when there's one. */
export function mergedBooks(
  maps: ReadonlyMap<string, BookRef[]>[],
): ReadonlyMap<string, BookRef[]> {
  if (maps.length === 0) return NO_BOOKS;
  if (maps.length === 1) return maps[0] ?? NO_BOOKS;
  const merged = new Map<string, BookRef[]>();
  for (const map of maps)
    for (const [file, books] of map) merged.set(file, [...(merged.get(file) ?? []), ...books]);
  return merged;
}
