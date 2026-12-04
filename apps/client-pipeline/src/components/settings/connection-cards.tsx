import { useQuery } from "@tanstack/react-query";
import { QueryResult } from "#components/query-result";
import { SECTIONS } from "#components/settings/sections";
import { SettingsCard } from "#components/settings/settings-card";
import { settingsQuery } from "#queries/settings";

/** Settings › Connections: the Cloudflare R2 and GitHub cards, filled in from the saved settings. */
export function ConnectionCards() {
  const settings = useQuery(settingsQuery);
  return (
    <QueryResult query={settings} pendingLabel="Reading settings…">
      {(data) =>
        SECTIONS.map((config) => (
          <SettingsCard key={config.section} config={config} stored={data[config.section]} />
        ))
      }
    </QueryResult>
  );
}
