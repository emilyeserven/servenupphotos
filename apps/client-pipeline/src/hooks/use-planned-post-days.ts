import { useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import type { PlannedPostDays } from "#utils/plugin-manifest";

/**
 * The days every switched-on plugin plans photos to post on (its manifest's `plannedPostDays`), such
 * as the Instagram calendar's, as the next Commit will have them; none while no such plugin is on.
 */
export function usePlannedPostDays(): PlannedPostDays[] {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return useMemo(
    () => manifests.flatMap((manifest) => manifest.plannedPostDays?.(data) ?? []),
    [manifests, data],
  );
}
