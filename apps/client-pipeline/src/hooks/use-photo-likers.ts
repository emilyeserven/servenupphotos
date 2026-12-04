import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { mergedLikers } from "#utils/merged-likers";
import type { Liker } from "@servenup/shared/utils/liked-by";

/**
 * Who liked each photo, by photo ID, from every switched-on plugin that keeps likes (its manifest's
 * `likedBy`), as the next Commit will have them; none while no such plugin is on. The Gallery's
 * heart badges count them and the Groups picker's Likes filters by them.
 */
export function usePhotoLikers(): ReadonlyMap<number, Liker[]> {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return mergedLikers(manifests.flatMap((manifest) => manifest.likedBy?.(data) ?? []));
}
