/** No photo hidden: what pages read while no switched-on plugin hides any. */
const NONE: ReadonlySet<number> = new Set();

/**
 * Every set of hidden photo IDs as one, or the one set as it is when there's one, so the same data
 * gives the same set.
 */
export function mergedHidden(sets: ReadonlySet<number>[]): ReadonlySet<number> {
  if (sets.length === 0) return NONE;
  if (sets.length === 1) return sets[0] ?? NONE;
  return new Set(sets.flatMap((set) => [...set]));
}
