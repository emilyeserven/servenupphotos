import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { mergedBooks } from "#utils/merged-books";
import type { BookRef } from "@servenup/shared/utils/in-book";

/**
 * The photo books each photo file is placed in, by its path, from every switched-on plugin that
 * keeps photo books (its manifest's `inBooks`), as the next Commit will have them; none while no
 * such plugin is on. The Groups picker's Book filters by them.
 */
export function usePhotoBooks(): ReadonlyMap<string, BookRef[]> {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return mergedBooks(manifests.flatMap((manifest) => manifest.inBooks?.(data) ?? []));
}
