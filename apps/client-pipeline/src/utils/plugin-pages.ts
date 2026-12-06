import type { QueryClient } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { pluginsQuery } from "#queries/plugins";
import { pluginPages } from "#utils/plugins.gen";

/**
 * The plugin a page belongs to, from its path's first part (a plugin's pages are all under
 * `/<plugin ID>/`), or undefined for one of the pipeline's own pages.
 */
export function pluginOfPage(pathname: string, plugins: readonly string[]): string | undefined {
  const first = pathname.split("/")[1] ?? "";
  return plugins.includes(first) ? first : undefined;
}

/**
 * Turns a plugin's page away with Not Found while the plugin is switched off in Settings, before its
 * code is loaded. The pipeline's own pages pass straight through without asking the backend.
 */
export async function guardPluginPage(pathname: string, queryClient: QueryClient) {
  const id = pluginOfPage(pathname, pluginPages);
  if (!id) return;
  const { plugins } = await queryClient.ensureQueryData(pluginsQuery);
  if (!plugins.some((p) => p.id === id && p.enabled)) throw notFound();
}

/**
 * Whether the page with the route path to (such as `/tags/$id`) can open: it's one of routes (the
 * route tree's paths, which a deleted plugin's pages aren't in) and, for a plugin's page, the plugin
 * is in enabled, the IDs of the plugins switched on, or enabled isn't read yet.
 */
export function pluginPageOn(
  to: string,
  routes: object,
  enabled: readonly string[] | undefined,
): boolean {
  // An index page is in the tree as `/tags/`, so a link to `/tags` checks both.
  if (!Object.hasOwn(routes, to) && !Object.hasOwn(routes, `${to}/`)) return false;
  const id = pluginOfPage(to, pluginPages);
  return !id || !enabled || enabled.includes(id);
}
