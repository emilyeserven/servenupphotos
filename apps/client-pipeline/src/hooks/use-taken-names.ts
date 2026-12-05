import { useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import type { TakenName } from "#utils/taken-names";

/**
 * The names every switched-on plugin keeps (its manifest's `takenNames`, such as Metadata Groups'),
 * as the next Commit will have them, for the tag and album prompts; none while no such plugin is on.
 */
export function useTakenNames(): TakenName[] {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return useMemo(
    () => manifests.flatMap((manifest) => manifest.takenNames?.(data) ?? []),
    [manifests, data],
  );
}
