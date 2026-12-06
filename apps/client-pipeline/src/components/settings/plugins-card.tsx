import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinkIcon } from "lucide-react";
import { ErrorNote } from "#components/error-note";
import { QueryResult } from "#components/query-result";
import { PluginIcon } from "#components/settings/plugin-icon";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import {
  type PluginInfo,
  type PluginsResponse,
  pluginsQuery,
  switchPluginMutation,
} from "#queries/plugins";
import {
  type RequiresNotes,
  pluginGroups,
  pluginTree,
  requiresNotes,
} from "#utils/plugin-requires";
import { cn } from "#utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The plugins list with one plugin replaced by its saved state. */
function withSaved(old: PluginsResponse | undefined, saved: PluginInfo) {
  return old && { plugins: old.plugins.map((p) => (p.id === saved.id ? saved : p)) };
}

/** A plugin's switch, saved as soon as it's flipped, and where it shows: where it's going while saving. */
function usePluginSwitch(plugin: PluginInfo) {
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
  const shown = flip.variables && flip.isPending ? flip.variables.enabled : plugin.switchedOn;
  return { flip, shown };
}

/** The notes under a plugin's description about the plugins it needs and that need it. */
function RequiresLines({ notes }: { notes: RequiresNotes }) {
  return (
    <>
      {notes.warning && (
        <p className="text-sm text-amber-700 dark:text-amber-400">{notes.warning}</p>
      )}
      {notes.notes.map((note) => (
        <p key={note} className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <LinkIcon aria-hidden className="size-3.5 shrink-0" />
          {note}
        </p>
      ))}
    </>
  );
}

/**
 * One plugin's tile: its icon, name and what it adds, with its switch. Clicking anywhere on the
 * tile flips it. A plugin that's on has its icon filled in.
 */
function PluginTile({ plugin, plugins }: { plugin: PluginInfo; plugins: PluginInfo[] }) {
  const { flip, shown } = usePluginSwitch(plugin);
  const id = `plugin-${plugin.id}`;
  return (
    <div
      className={cn(
        "bg-card hover:border-primary/40 relative flex flex-col gap-3 rounded-lg border p-4 transition-colors",
        plugin.enabled && "border-primary/25",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-md",
            plugin.enabled
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground",
          )}
        >
          <PluginIcon name={plugin.icon} className="size-5" />
        </span>
        {/* The label covers the whole tile, so clicking anywhere on it flips the switch. */}
        <label
          htmlFor={id}
          className="min-w-0 flex-1 cursor-pointer pt-2.5 text-sm leading-tight font-medium after:absolute after:inset-0 after:rounded-lg"
        >
          {plugin.name}
        </label>
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="accent-primary relative z-10 mt-2.5 size-4 shrink-0 cursor-pointer"
          checked={shown}
          aria-describedby={`${id}-help`}
          onChange={(event) => flip.mutate({ id: plugin.id, enabled: event.target.checked })}
        />
      </div>
      <p id={`${id}-help`} className="text-muted-foreground text-sm">
        {plugin.description}
      </p>
      <RequiresLines notes={requiresNotes(plugins, plugin, shown)} />
      {flip.isError && <ErrorNote error={flip.error} />}
    </div>
  );
}

/** The tiles of some plugins, three across on wide screens. */
function TileGrid({ shown, plugins }: { shown: PluginInfo[]; plugins: PluginInfo[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {shown.map((plugin) => (
        <PluginTile key={plugin.id} plugin={plugin} plugins={plugins} />
      ))}
    </div>
  );
}

/**
 * The plugins' tiles: the plugins on their own first, then each plugin that others need in a
 * box of its own with those plugins, headed by its name.
 */
function PluginGrids({ plugins }: { plugins: PluginInfo[] }) {
  const { alone, groups } = pluginGroups(pluginTree(plugins));
  return (
    <div className="flex flex-col gap-6">
      <TileGrid shown={alone} plugins={plugins} />
      {groups.map((group) => (
        <section
          key={group[0]?.id}
          aria-label={`${group[0]?.name} group`}
          className="bg-muted/40 flex flex-col gap-3 rounded-xl border border-dashed p-4"
        >
          <h3 className="text-sm font-medium">{group[0]?.name} and the plugins that need it</h3>
          <TileGrid shown={group} plugins={plugins} />
        </section>
      ))}
    </div>
  );
}

/**
 * Settings' Plugins card: a grid of tiles, one for each plugin the backend has, each with its icon
 * and a switch that turns its pages and its backend routes on or off without a restart
 * (`docs/plugin-architecture.md`). Plugins that depend on each other are boxed together.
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
              <PluginGrids plugins={data.plugins} />
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}
