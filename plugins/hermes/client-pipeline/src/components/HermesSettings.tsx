import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { ProfilesCard } from "#components/ProfilesCard";
import { SkillCard } from "#components/SkillCard";
import { TestPromptCard } from "#components/TestPromptCard";
import { hermesSettingsQuery, saveHermesSettings, testHermesSettings } from "#queries/hermes";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import type { SectionConfig } from "@servenup/client-pipeline/src/components/settings/sections";
import { SettingsCard } from "@servenup/client-pipeline/src/components/settings/settings-card";

/** The card's form: the address, and the API key, which is write-only. */
const BASE: Omit<SectionConfig, "save"> = {
  section: "hermes",
  title: "Hermes Agent",
  description:
    "Hermes's API server, which answers the prompts sent with Send to Hermes. Pick the models you can choose from in Hermes itself.",
  fields: [{ name: "url", label: "Address", placeholder: "http://host.docker.internal:8642" }],
  secret: { name: "key", label: "API key" },
  switches: [],
  secretHelp: () => <KeyHelp />,
  test: testHermesSettings,
};

/** Where the key comes from and how to point Hermes at the pipeline's skill. */
function KeyHelp() {
  return (
    <span className="text-muted-foreground text-xs">
      The <code>API_SERVER_KEY</code> in <code>~/.hermes/.env</code>, with{" "}
      <code>API_SERVER_ENABLED=true</code> and <code>hermes gateway</code> running. Leave the
      address empty for the default: <code>host.docker.internal</code> when the pipeline runs in
      Docker, which needs <code>API_SERVER_HOST=0.0.0.0</code> on Linux. Copy the pipeline&apos;s
      skill into Hermes from below, or add this repo&apos;s{" "}
      <code>plugins/hermes/be-pipeline/skills</code> to <code>skills.external_dirs</code> in{" "}
      <code>~/.hermes/config.yaml</code>.
    </span>
  );
}

/**
 * Hermes's page in Settings: its address and API key, with Save and Test connection; the other
 * profiles to send to; the pipeline's skill to copy into Hermes; and a test prompt.
 */
export function HermesSettings() {
  const queryClient = useQueryClient();
  const settings = useQuery(hermesSettingsQuery);
  const config = useMemo<SectionConfig>(
    () => ({
      ...BASE,
      save: async (body) => {
        const saved = await saveHermesSettings(body);
        queryClient.setQueryData(hermesSettingsQuery.queryKey, saved);
        await queryClient.invalidateQueries({ queryKey: ["hermes", "models"] });
        return saved;
      },
    }),
    [queryClient],
  );
  return (
    <QueryResult query={settings} pendingLabel="Reading the Hermes settings…">
      {(stored) => (
        <div className="flex flex-col gap-6">
          <SettingsCard config={config} stored={stored} />
          <ProfilesCard stored={stored.profiles} />
          <SkillCard />
          <TestPromptCard />
        </div>
      )}
    </QueryResult>
  );
}
