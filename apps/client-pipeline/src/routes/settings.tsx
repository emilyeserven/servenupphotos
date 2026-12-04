import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/page";
import { QueryResult } from "@/components/query-result";
import { ChromeExtensionCard } from "@/components/settings/chrome-extension-card";
import { PluginsCard } from "@/components/settings/plugins-card";
import { SECTIONS } from "@/components/settings/sections";
import { SettingsCard } from "@/components/settings/settings-card";
import { Slot } from "@/components/slot";
import { settingsQuery } from "@/queries/settings";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const settings = useQuery(settingsQuery);

  return (
    <Page
      title="Settings"
      description="Connections the pipeline will use. Secrets are stored on the backend and can be replaced, but never read back."
    >
      <QueryResult query={settings} pendingLabel="Reading settings…">
        {(data) =>
          SECTIONS.map((config) => (
            <SettingsCard key={config.section} config={config} stored={data[config.section]} />
          ))
        }
      </QueryResult>
      <Slot id="settings.cards" />
      <PluginsCard />
      <ChromeExtensionCard />
    </Page>
  );
}
