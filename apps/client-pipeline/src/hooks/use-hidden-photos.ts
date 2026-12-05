import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { mergedHidden } from "#utils/merged-hidden";

/**
 * The IDs of the photos a switched-on plugin keeps off the portfolio (its manifest's
 * `hiddenPhotos`), such as the Compare plugin's Unselected Photos, as the next Commit will have
 * them; none while no such plugin is on. The drafts lists, Next untitled photo and the photo
 * prompts leave them out, since Commit leaves them out of ALLPHOTOS.json and their images may be
 * gone.
 */
export function useHiddenPhotos(): ReadonlySet<number> {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return mergedHidden(manifests.flatMap((manifest) => manifest.hiddenPhotos?.(data) ?? []));
}
