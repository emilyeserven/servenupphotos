import type { PluginInfo } from "#queries/plugins";

/**
 * The names of the plugins plugin requires whose switch is off, such as ["Instagram"] for Post
 * Directly to Instagram while Instagram is off; a required plugin the backend doesn't have is named
 * by its ID.
 */
export function requiredOff(
  plugins: readonly Pick<PluginInfo, "id" | "name" | "switchedOn">[],
  plugin: Pick<PluginInfo, "requires">,
): string[] {
  return plugin.requires.flatMap((id) => {
    const required = plugins.find((p) => p.id === id);
    if (!required) return [id];
    return required.switchedOn ? [] : [required.name];
  });
}

/** A plugin in the Plugins card's list, with the plugins that require it nested under it. */
export interface PluginNode<T> {
  plugin: T;
  /** The plugins that need this one on, each listed under the first plugin it requires. */
  children: PluginNode<T>[];
}

/**
 * The plugins as a tree, in their order: each plugin under the first plugin it requires (Post
 * Directly to Instagram under Instagram), and at the top when it requires none, or none the list
 * has. A plugin is listed once, so a loop of requires puts its plugins at the top.
 */
export function pluginTree<T extends Pick<PluginInfo, "id" | "requires">>(
  plugins: readonly T[],
): PluginNode<T>[] {
  const ids = new Set(plugins.map((p) => p.id));
  const parentOf = (p: T) => p.requires.find((id) => ids.has(id) && id !== p.id);
  const placed = new Set<string>();
  const nodeOf = (plugin: T): PluginNode<T> => {
    placed.add(plugin.id);
    const children = plugins.filter((p) => !placed.has(p.id) && parentOf(p) === plugin.id);
    return { plugin, children: children.map(nodeOf) };
  };
  const roots = plugins.filter((p) => parentOf(p) === undefined).map(nodeOf);
  const looped = plugins.flatMap((p) => (placed.has(p.id) ? [] : [nodeOf(p)]));
  return [...roots, ...looped];
}
