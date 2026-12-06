import { type UpdateDataSection, updateDataSections } from "#components/update-data/sections";
import { usePluginManifests } from "#hooks/use-plugin-manifests";

/** Every Update Data subpage that's on, and whether a plugin's code is still loading. */
interface UpdateDataSections {
  /** The pipeline's own subpages, then each switched-on plugin's, in plugin ID order. */
  sections: readonly UpdateDataSection[];
  /** Whether the plugin list or a switched-on plugin's code is still loading. */
  pending: boolean;
}

/**
 * Update Data's subpages: the pipeline's own, then the ones the switched-on plugins add, such as
 * Quality Check. A plugin that's off adds none.
 */
export function useUpdateDataSections(): UpdateDataSections {
  const { manifests, pending } = usePluginManifests();
  const plugins = manifests.flatMap((manifest) => manifest.updateDataSections ?? []);
  return {
    sections: plugins.length ? [...updateDataSections, ...plugins] : updateDataSections,
    pending,
  };
}
