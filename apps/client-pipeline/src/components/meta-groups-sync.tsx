import { useEffect, useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { setMetaGroups } from "@servenup/shared/utils/metadata-groups";

/**
 * Gives the Gallery's Grid filters every metadata group the switched-on plugins keep (their
 * manifests' `metaGroups`, such as Metadata Groups'), as the next Commit will have them; none while
 * no such plugin is on. Draws nothing.
 */
export function MetaGroupsSync() {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  const groups = useMemo(
    () => manifests.flatMap((manifest) => manifest.metaGroups?.(data) ?? []),
    [manifests, data],
  );
  useEffect(() => setMetaGroups(groups), [groups]);
  return null;
}
