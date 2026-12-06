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

/**
 * The names of the plugins that need plugin on, such as ["Post Directly to Instagram"] for
 * Instagram, so turning it off turns them off too.
 */
function requiredBy(
  plugins: readonly Pick<PluginInfo, "id" | "name" | "requires">[],
  plugin: Pick<PluginInfo, "id">,
): string[] {
  return plugins
    .filter((p) => p.id !== plugin.id && p.requires.includes(plugin.id))
    .map((p) => p.name);
}

/** What a plugin's tile says about the plugins it needs and the plugins that need it. */
export interface RequiresNotes {
  /** Why the plugin stays off though its switch is on, while a plugin it needs is off. */
  warning?: string;
  /** Which plugins it needs (unless warning says so), and which turn off with it. */
  notes: string[];
}

/**
 * What plugin's tile says about the plugins it needs and the plugins that need it, while its switch
 * shows on or off: a warning while it's on and a plugin it needs is off, otherwise which plugins it
 * needs, and which turn off with it. A plugin the backend doesn't have is named by its ID.
 */
export function requiresNotes(
  plugins: readonly Pick<PluginInfo, "id" | "name" | "switchedOn" | "requires">[],
  plugin: Pick<PluginInfo, "id" | "requires">,
  on: boolean,
): RequiresNotes {
  const needsOff = requiredOff(plugins, plugin);
  const warning =
    on && needsOff.length > 0
      ? `Stays off until ${needsOff.join(" and ")} is turned on, since it needs ${needsOff.length === 1 ? "it" : "them"}.`
      : undefined;
  const names = plugin.requires.map((id) => plugins.find((p) => p.id === id)?.name ?? id);
  const neededBy = requiredBy(plugins, plugin);
  return {
    warning,
    notes: [
      ...(warning || names.length === 0 ? [] : [`Needs ${names.join(" and ")}`]),
      ...(neededBy.length === 0 ? [] : [`Turning it off also turns off ${neededBy.join(" and ")}`]),
    ],
  };
}

/**
 * The plugins in the tree's order, each followed by the plugins nested under it, so the Plugins
 * card's tiles put a plugin's dependents right after it.
 */
export function treeOrder<T>(nodes: readonly PluginNode<T>[]): T[] {
  return nodes.flatMap((node) => [node.plugin, ...treeOrder(node.children)]);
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
