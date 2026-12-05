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
import { type PluginNode, pluginTree, requiredOff } from "#utils/plugin-requires";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The plugins list with one plugin replaced by its saved state. */
function withSaved(old: PluginsResponse | undefined, saved: PluginInfo) {
  return old && { plugins: old.plugins.map((p) => (p.id === saved.id ? saved : p)) };
}

/**
 * Says a plugin whose switch is on stays off until the plugins it needs (needsOff, by name) are on;
 * nothing while its switch is off or none is off.
 */
function NeedsNote({ on, needsOff }: { on: boolean; needsOff: string[] }) {
  if (!on || needsOff.length === 0) return null;
  return (
    <p className="pl-7 text-sm text-amber-700 dark:text-amber-400">
      Stays off until {needsOff.join(" and ")} is turned on, since it needs{" "}
      {needsOff.length === 1 ? "it" : "them"}.
    </p>
  );
}

/** One plugin's switch, saved as soon as it's flipped, and the plugins it needs that are off (by name). */
function PluginSwitch({ plugin, needsOff }: { plugin: PluginInfo; needsOff: string[] }) {
  const queryClient = useQueryClient();
  const flip = useMutation({
    ...switchPluginMutation,
    onSuccess: (saved) => {
      queryClient.setQueryData<PluginsResponse>(pluginsQuery.queryKey, (old) =>
        withSaved(old, saved),
      );
      // Plugins that require this one turn on or off with it.
      void queryClient.invalidateQueries({ queryKey: pluginsQuery.queryKey });
    },
  });
  // While saving, show the switch where it's going.
  const shown = flip.variables && flip.isPending ? flip.variables.enabled : plugin.switchedOn;
  return (
    <div className="flex flex-col gap-1">
      <SettingsSwitch
        id={`plugin-${plugin.id}`}
        config={{ name: plugin.id, label: plugin.name, help: plugin.description }}
        value={shown}
        onChange={(enabled) => flip.mutate({ id: plugin.id, enabled })}
      />
      <NeedsNote on={shown} needsOff={needsOff} />
      {flip.isError && <ErrorNote error={flip.error} />}
    </div>
  );
}

/**
 * A plugin's switch with the switches of the plugins that require it nested under it, indented
 * beside a line, so it's clear turning it off turns them off too.
 */
function PluginBranch({ node, plugins }: { node: PluginNode<PluginInfo>; plugins: PluginInfo[] }) {
  return (
    <div className="flex flex-col gap-4">
      <PluginSwitch plugin={node.plugin} needsOff={requiredOff(plugins, node.plugin)} />
      {node.children.length > 0 && (
        <div className="ml-2 flex flex-col gap-4 border-l pl-5">
          {node.children.map((child) => (
            <PluginBranch key={child.plugin.id} node={child} plugins={plugins} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Settings' Plugins card: a switch for each plugin the backend has, which turns its pages and its
 * backend routes on or off without a restart (`docs/plugin-architecture.md`), each plugin nested
 * under the one it requires.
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
              pluginTree(data.plugins).map((node) => (
                <PluginBranch key={node.plugin.id} node={node} plugins={data.plugins} />
              ))
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}
