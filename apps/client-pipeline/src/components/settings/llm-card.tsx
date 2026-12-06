import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorNote } from "#components/error-note";
import { QueryResult } from "#components/query-result";
import { SettingsSwitch } from "#components/settings-switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { pluginsQuery } from "#queries/plugins";
import { saveLlmSwitchMutation, settingsQuery, type SettingsResponse } from "#queries/settings";

/**
 * Settings → LLM features: one switch that turns every LLM feature in the pipeline and its plugins
 * on or off, saved as soon as it's flipped. Off, the prompts, answer boxes and LLM pages are hidden,
 * the backend refuses their routes, and a plugin that's only an LLM feature, such as Hermes, is off.
 */
export function LlmCard() {
  const queryClient = useQueryClient();
  const read = useQuery(settingsQuery);
  const flip = useMutation({
    ...saveLlmSwitchMutation,
    onSuccess: (saved) => {
      queryClient.setQueryData<SettingsResponse>(settingsQuery.queryKey, saved);
      // A plugin that needs the LLM features turns on or off with them.
      void queryClient.invalidateQueries({ queryKey: pluginsQuery.queryKey });
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>LLM features</CardTitle>
        <CardDescription>
          The prompts to copy into an LLM, the boxes that read its answer, and the plugins that send
          prompts to one, such as Hermes. Turn them off for a pipeline without an LLM.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <QueryResult query={read} pendingLabel="Reading the settings…">
          {(settings) => (
            <SettingsSwitch
              id="llm-enabled"
              config={{
                name: "enabled",
                label: "Show and use LLM features",
                help: "Alt Text, Prompts, the Photo page's sparkle buttons, Bulk tagging, Album and Genre Suggestions, Bulk Places, Autogroup, the Tag tools and every other prompt. Off, they're hidden and the backend refuses them.",
              }}
              value={flip.isPending ? flip.variables : settings.llm.enabled}
              onChange={(enabled) => flip.mutate(enabled)}
            />
          )}
        </QueryResult>
        {flip.isError && <ErrorNote error={flip.error} />}
      </CardContent>
    </Card>
  );
}
