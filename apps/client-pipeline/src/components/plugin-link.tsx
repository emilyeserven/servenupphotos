import { Link, type LinkComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { usePluginPageOn } from "#hooks/use-plugin-page-on";

/** What `PluginLink` takes: a `Link`'s props, with the page named by a plain path. */
export interface PluginLinkProps extends Omit<LinkComponentProps, "to" | "params" | "search"> {
  /** The plugin's page by its route path, such as `/tags/$id` or `/places/bulk-places`. */
  to: `/${string}`;
  /** The values of the path's `$name` parts, such as `{ id: "japan" }`. */
  params?: Record<string, string>;
  /** The page's search, such as `{ tab: "trips" }`. */
  search?: Record<string, unknown>;
  /** What shows while the page can't open: its plugin is off or deleted. Nothing when left out. */
  fallback?: ReactNode;
}

/**
 * A link to a plugin's page from the pipeline's own code, such as the Dashboard's link to Bulk
 * Places. The host's typed routes can't name a plugin's page, since deleting the plugin's folder
 * takes the page out of the route tree, so this takes a plain path, and shows `fallback` instead
 * while the plugin is off or gone (`docs/plugin-architecture.md`).
 */
export function PluginLink({ to, params, search, fallback = null, ...props }: PluginLinkProps) {
  const on = usePluginPageOn(to);
  if (!on) return fallback;
  // A plain path, checked against the route tree at runtime above rather than by TypeScript.
  return <Link to={to as never} params={params as never} search={search as never} {...props} />;
}
