import type { MapExtension } from "#utils/map-extension";
import type { KeptGroup } from "#utils/map-groups";
import type { MapLayerExtension } from "#utils/map-layer-extension";
import { portfolioPlugins } from "#utils/plugins.gen";

/** A switched-on plugin's map extension, with its plugin's ID. */
type PluginMap = MapExtension & { plugin: string };

/** What each switched-on plugin adds to the map, plugin by plugin. */
export const mapExtensions: PluginMap[] = portfolioPlugins.flatMap((p) =>
  p.map ? [{ ...p.map, plugin: p.id }] : [],
);

/** Every group the switched-on plugins keep together as one marker, plugin by plugin. */
export const keptGroups: KeptGroup[] = mapExtensions.flatMap(({ plugin, groups }) =>
  groups.map((group) => ({ ...group, plugin })),
);

/** The map extension of the plugin with this ID, while it's on. */
export function mapExtensionOf(plugin: string): PluginMap | undefined {
  return mapExtensions.find((extension) => extension.plugin === plugin);
}

/** What each switched-on plugin draws on the map besides photos, such as Trips' lines, plugin by plugin. */
export const mapLayers: (MapLayerExtension & { plugin: string })[] = portfolioPlugins.flatMap((p) =>
  p.mapLayer ? [{ ...p.mapLayer, plugin: p.id }] : [],
);
