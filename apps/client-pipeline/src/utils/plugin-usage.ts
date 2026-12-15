import type { PluginUsage } from "#queries/plugins";
import { count } from "@servenup/shared/utils/words";

/** What a plugin's tile says about its data, and whether that makes it a plugin nobody uses. */
interface UsageNote {
  /** True when the plugin has no data of any kind: no files, photos, settings or local files. */
  unused: boolean;
  /**
   * What the tile says, such as "12 files · 4 photos", "No saved data" for a plugin that keeps data
   * but has none, or "Keeps no data of its own" for one, such as a portfolio view, that never keeps
   * any.
   */
  label: string;
}

/** The parts of a plugin's data that it has, such as ["12 files", "settings saved"]. */
function usedParts(usage: PluginUsage): string[] {
  return [
    usage.files > 0 && count(usage.files, "file"),
    usage.photos > 0 && count(usage.photos, "photo"),
    usage.settings && "settings saved",
    usage.localFiles > 0 && count(usage.localFiles, "local file"),
  ].filter((part) => typeof part === "string");
}

/** What a plugin's tile says about its data, from GET /api/plugins/usage's entry for it. */
export function usageNote(usage: PluginUsage): UsageNote {
  const parts = usedParts(usage);
  if (parts.length > 0) return { unused: false, label: parts.join(" · ") };
  return { unused: true, label: usage.keepsData ? "No saved data" : "Keeps no data of its own" };
}

/** The IDs of the plugins with no data of any kind, for the Plugins card's Without data filter. */
export function unusedPluginIds(usage: readonly PluginUsage[]): Set<string> {
  return new Set(usage.filter((u) => usageNote(u).unused).map((u) => u.id));
}
