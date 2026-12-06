import { Link, type LinkComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { isPageOn } from "#utils/plugin-pages";

/** What `PluginLink` takes: a `Link`'s props, with the page named by a plain path. */
export interface PluginLinkProps extends Omit<LinkComponentProps, "to" | "params" | "search"> {
  /** The plugin's page by its route path, such as `/map` or `/albums/$id`. */
  to: `/${string}`;
  /** The values of the path's `$name` parts, such as `{ id: "japan" }`. */
  params?: Record<string, string>;
  /** The page's search, or a function from the current search to it. */
  search?: Record<string, unknown> | ((prev: Record<string, unknown>) => Record<string, unknown>);
  /** What shows while the page isn't in this build: its plugin is off or deleted. Nothing when left out. */
  fallback?: ReactNode;
}

/**
 * A link to a plugin's page from the portfolio's own code or another plugin's, such as the photo
 * viewer's **View on map**. The typed routes can't name a plugin's page, since deleting the
 * plugin's folder takes the page out of the route tree, so this takes a plain path, and shows
 * `fallback` instead while the page isn't in the build (`isPageOn`, `docs/plugin-architecture.md`).
 */
export function PluginLink({ to, params, search, fallback = null, ...props }: PluginLinkProps) {
  if (!isPageOn(to)) return fallback;
  // A plain path, checked against the build's pages above rather than by TypeScript.
  return <Link to={to as never} params={params as never} search={search as never} {...props} />;
}
