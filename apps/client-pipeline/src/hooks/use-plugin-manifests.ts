import { useQueries, useQuery } from "@tanstack/react-query";
import { pluginsQuery } from "#queries/plugins";
import type { PluginLoader, PluginManifest } from "#utils/plugin-manifest";
import { pluginLoaders } from "#utils/plugins.gen";

/** The IDs of the plugins switched on in Settings that have client code, with their loaders. */
function useEnabledLoaders(loaders: Record<string, PluginLoader>) {
  const plugins = useQuery({ ...pluginsQuery, enabled: Object.keys(loaders).length > 0 });
  const enabled = (plugins.data?.plugins ?? []).flatMap(
    ({ id, enabled }): [string, PluginLoader][] => {
      const load = loaders[id];
      return enabled && load ? [[id, load]] : [];
    },
  );
  return { enabled, pending: plugins.isPending };
}

/** The switched-on plugins' manifests, and whether any are still loading. */
interface PluginManifests {
  /** Every switched-on plugin's manifest that has loaded, in plugin ID order. */
  manifests: PluginManifest[];
  /** Whether the plugin list or a switched-on plugin's code is still loading. */
  pending: boolean;
}

/**
 * The manifest of every plugin switched on in Settings, loading each plugin's code the first time
 * it's needed. A plugin whose code is still loading isn't listed yet.
 */
export function usePluginManifests(): PluginManifests {
  const { enabled, pending } = useEnabledLoaders(pluginLoaders);
  const manifests = useQueries({
    queries: enabled.map(([plugin, load]) => ({
      queryKey: ["plugin-manifest", plugin],
      queryFn: async () => (await load()).default,
      staleTime: Infinity,
    })),
  });
  return {
    manifests: manifests.flatMap(({ data }) => (data ? [data] : [])),
    pending: pending || manifests.some((m) => m.isPending),
  };
}
