import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorNote } from "#components/error-note";
import { QueryResult } from "#components/query-result";
import { SettingsSwitch } from "#components/settings-switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import {
  type PluginInfo,
  type PluginsResponse,
  pluginsQuery,
  switchPluginMutation,
} from "#queries/plugins";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The plugins list with one plugin replaced by its saved state. */
function withSaved(old: PluginsResponse | undefined, saved: PluginInfo) {
  return old && { plugins: old.plugins.map((p) => (p.id === saved.id ? saved : p)) };
}

/** One plugin's switch, saved as soon as it's flipped. */
function PluginSwitch({ plugin }: { plugin: PluginInfo }) {
  const queryClient = useQueryClient();
  const flip = useMutation({
    ...switchPluginMutation,
    onSuccess: (saved) =>
      queryClient.setQueryData<PluginsResponse>(pluginsQuery.queryKey, (old) =>
        withSaved(old, saved),
      ),
  });
  // While saving, show the switch where it's going.
  const shown = flip.variables && flip.isPending ? flip.variables.enabled : plugin.enabled;
  return (
    <div className="flex flex-col gap-1">
      <SettingsSwitch
        id={`plugin-${plugin.id}`}
        config={{ name: plugin.id, label: plugin.name, help: plugin.description }}
        value={shown}
        onChange={(enabled) => flip.mutate({ id: plugin.id, enabled })}
      />
      {flip.isError && <ErrorNote error={flip.error} />}
    </div>
  );
}

/**
 * Settings' Plugins card: a switch for each plugin the backend has, which turns its pages and its
 * backend routes on or off without a restart (`docs/plugin-architecture.md`).
 */
export function PluginsCard() {
  const plugins = useQuery(pluginsQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plugins</CardTitle>
        <CardDescription>
          Features that can be turned on or off. A plugin that's off keeps its saved data, but its
          pages and its backend routes are hidden until it's turned on again.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <QueryResult query={plugins} pendingLabel="Reading plugins…">
          {(data) =>
            data.plugins.length === 0 ? (
              <EmptyNote>No plugins are installed yet.</EmptyNote>
            ) : (
              data.plugins.map((plugin) => <PluginSwitch key={plugin.id} plugin={plugin} />)
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}
