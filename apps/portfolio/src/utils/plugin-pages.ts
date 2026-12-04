import { notFound } from "@tanstack/react-router";
import { pluginPages, portfolioPlugins } from "#utils/plugins.gen";

/**
 * The plugin a page belongs to, from its path's first part (a plugin's pages are all under
 * `/<plugin ID>`), or undefined for one of the portfolio's own pages.
 */
function pluginOfPage(pathname: string, plugins: readonly string[]): string | undefined {
  const first = pathname.split("/")[1] ?? "";
  return plugins.includes(first) ? first : undefined;
}

/**
 * Turns a plugin's page away with Not Found while the plugin is switched off in the pipeline (its
 * portfolio part isn't in this build), before the page's code is loaded.
 */
export function guardPluginPage(pathname: string) {
  const id = pluginOfPage(pathname, pluginPages);
  if (id && !portfolioPlugins.some((p) => p.id === id)) throw notFound();
}
