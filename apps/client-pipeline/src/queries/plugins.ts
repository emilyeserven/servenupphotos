import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { put, requestJson } from "#queries/request";

/** One plugin compiled into the backend, as a tile in Settings' Plugins card. */
export interface PluginInfo {
  /** The plugin's folder name under plugins/, such as "instagram". */
  id: string;
  /** What the Plugins card calls the plugin. */
  name: string;
  /** One sentence saying what the plugin adds. */
  description: string;
  /**
   * The Lucide icon on the plugin's tile, by its kebab-case name, such as "book-open", as the
   * plugin's Go part names it; empty when it names none.
   */
  icon: string;
  /** Whether the plugin is on: its switch is on, and so is every plugin it requires. */
  enabled: boolean;
  /** Whether the plugin's own switch is on, which Settings shows, even while a plugin it requires is off. */
  switchedOn: boolean;
  /** The IDs of the plugins it needs on, such as "instagram"; empty when it needs none. */
  requires: string[];
  /**
   * Whether the plugin writes over the photos' EXIF values (its field rules, such as Camera
   * Overrides'), so the pages keep what its rules already wrote while it's off; left out when not.
   */
  fieldRules?: boolean;
}

/** The answer of GET /api/plugins: every plugin with its switch. */
export interface PluginsResponse {
  plugins: PluginInfo[];
}

/** Every plugin the backend has, with whether each is switched on. */
export const pluginsQuery = queryOptions({
  queryKey: ["plugins"],
  queryFn: () => requestJson<PluginsResponse>("/api/plugins"),
});

/**
 * Turns one plugin on or off; the backend follows the switch from the next request on, and saves it
 * as a change waiting for Commit (`plugins/<id>.json`) so the portfolio's next build follows it too.
 */
export const switchPluginMutation = mutationOptions({
  meta: { saves: true },
  mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
    put<PluginInfo>(`/api/plugins/${encodeURIComponent(id)}`, { enabled }),
});
