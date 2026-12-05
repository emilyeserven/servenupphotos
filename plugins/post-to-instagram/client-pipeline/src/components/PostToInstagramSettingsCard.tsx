import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { InstagramTokenHelp } from "#components/InstagramTokenHelp";
import {
  postToInstagramSettingsQuery,
  savePostToInstagramSettings,
  testPostToInstagramSettings,
} from "#queries/settings";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import type { SectionConfig } from "@servenup/client-pipeline/src/components/settings/sections";
import { SettingsCard } from "@servenup/client-pipeline/src/components/settings/settings-card";

/** The card's form: only the token, which is write-only. */
const BASE: Omit<SectionConfig, "save"> = {
  section: "post-to-instagram",
  title: "Post Directly to Instagram",
  description:
    "Access token the Instagram queue posts with. The backend refreshes it every week, so it doesn't run out after 60 days.",
  fields: [],
  secret: { name: "token", label: "Access token" },
  switches: [],
  secretHelp: () => <InstagramTokenHelp />,
  test: testPostToInstagramSettings,
};

/** The plugin's card in Settings: the Instagram token, with Save and Test connection. */
export function PostToInstagramSettingsCard() {
  const queryClient = useQueryClient();
  const settings = useQuery(postToInstagramSettingsQuery);
  const config = useMemo<SectionConfig>(
    () => ({
      ...BASE,
      save: async (body) => {
        const saved = await savePostToInstagramSettings(body);
        queryClient.setQueryData(postToInstagramSettingsQuery.queryKey, saved);
        return saved;
      },
    }),
    [queryClient],
  );
  return (
    <QueryResult query={settings} pendingLabel="Reading the Instagram settings…">
      {(stored) => <SettingsCard config={config} stored={stored} />}
    </QueryResult>
  );
}
