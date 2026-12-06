import { notFound } from "@tanstack/react-router";
import { pluginOfPage } from "#utils/plugin-of-page";
import { claimedPaths, hostPages, pluginPages, portfolioPlugins } from "#utils/plugins.gen";

/**
 * Whether the page is in this build: one of the portfolio's own, or a page of a plugin switched on
 * in the pipeline. A page of a plugin whose folder was deleted is neither. A link to a plugin's
 * page, such as the Map's, checks it before showing (`PluginLink` does).
 */
export function isPageOn(pathname: string): boolean {
  const id = pluginOfPage(pathname, pluginPages, claimedPaths);
  if (id) return portfolioPlugins.some((p) => p.id === id);
  return hostPages.includes(pathname.split("/")[1] ?? "");
}

/**
 * Turns a plugin's page away with Not Found while the plugin is switched off in the pipeline (its
 * portfolio part isn't in this build), before the page's code is loaded.
 */
export function guardPluginPage(pathname: string) {
  if (!isPageOn(pathname)) throw notFound();
}
