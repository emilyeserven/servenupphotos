import { notFound } from "@tanstack/react-router";
import { pluginOfPage } from "#utils/plugin-of-page";
import { claimedPaths, pluginPages, portfolioPlugins } from "#utils/plugins.gen";

/**
 * Turns a plugin's page away with Not Found while the plugin is switched off in the pipeline (its
 * portfolio part isn't in this build), before the page's code is loaded.
 */
export function guardPluginPage(pathname: string) {
  const id = pluginOfPage(pathname, pluginPages, claimedPaths);
  if (id && !portfolioPlugins.some((p) => p.id === id)) throw notFound();
}
