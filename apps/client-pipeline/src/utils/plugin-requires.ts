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
