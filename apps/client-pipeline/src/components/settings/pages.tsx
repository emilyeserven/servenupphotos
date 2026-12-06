import { AppWindowIcon, CableIcon, PuzzleIcon, SparklesIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { NavSection } from "#components/section-nav";
import { ChromeExtensionCard } from "#components/settings/chrome-extension-card";
import { ConnectionCards } from "#components/settings/connection-cards";
import { LlmCard } from "#components/settings/llm-card";
import { PluginsCard } from "#components/settings/plugins-card";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { PluginBoundary } from "@servenup/shared/components/plugin-boundary";

/** One of Settings' pages, picked from its side navigation. */
export interface SettingsPage extends NavSection {
  /** Draws the page's cards. */
  render: () => ReactNode;
}

/** The pipeline's own Settings pages, in the order the side navigation lists them. */
const HOST_PAGES: readonly SettingsPage[] = [
  { slug: "connections", title: "Connections", icon: CableIcon, render: () => <ConnectionCards /> },
  {
    slug: "chrome-extension",
    title: "Chrome extension",
    icon: AppWindowIcon,
    render: () => <ChromeExtensionCard />,
  },
  // The switch for every LLM feature, the host's and the plugins'.
  { slug: "llm", title: "LLM features", icon: SparklesIcon, render: () => <LlmCard /> },
  // Under a Plugins header, with each switched-on plugin's own page after it.
  {
    slug: "plugins",
    title: "All plugins",
    icon: PuzzleIcon,
    heading: "Plugins",
    render: () => <PluginsCard />,
  },
];

/** The Settings page `/settings` opens: Connections. */
export const FIRST_SETTINGS_PAGE = "connections";

/**
 * Settings' pages: the pipeline's own, then, under the Plugins header, All plugins and one for each switched-on plugin with settings (its
 * manifest's `settings`), at `/settings/<plugin ID>`. `pending` is true while the plugins load.
 */
export function useSettingsPages(): { pages: SettingsPage[]; pending: boolean } {
  const { manifests, pending } = usePluginManifests();
  const plugins = manifests.flatMap(({ id, settings }): SettingsPage[] => {
    if (!settings) return [];
    const Settings = settings.component;
    return [
      {
        slug: id,
        title: settings.title,
        icon: settings.icon,
        render: () => (
          <PluginBoundary plugin={id}>
            <Settings />
          </PluginBoundary>
        ),
      },
    ];
  });
  return { pages: [...HOST_PAGES, ...plugins], pending };
}
