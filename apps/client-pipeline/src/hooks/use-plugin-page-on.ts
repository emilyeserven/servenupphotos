import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { pluginsQuery } from "#queries/plugins";
import { pluginPageOn } from "#utils/plugin-pages";

/**
 * Whether the page with the route path to (such as `/tags/$id`) can open: it's in the route tree,
 * which a deleted plugin's pages aren't, and, for a plugin's page, the plugin is switched on. While
 * the plugin list is still being read, a plugin's page counts as on, so its links don't flicker in.
 */
export function usePluginPageOn(to: string): boolean {
  const router = useRouter();
  const { data } = useQuery(pluginsQuery);
  const enabled = data?.plugins.filter((p) => p.enabled).map((p) => p.id);
  return pluginPageOn(to, router.routesByPath, enabled);
}
