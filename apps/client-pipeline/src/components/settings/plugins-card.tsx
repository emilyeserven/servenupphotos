import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DatabaseIcon, LinkIcon, SparklesIcon } from "lucide-react";
import { useState } from "react";
import { ErrorNote } from "#components/error-note";
import { QueryResult } from "#components/query-result";
import { PluginIcon } from "#components/settings/plugin-icon";
import { Button } from "#components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { useLlmEnabled } from "#hooks/use-llm-enabled";
import {
  type PluginInfo,
  type PluginUsage,
  type PluginsResponse,
  pluginUsageQuery,
  pluginsQuery,
  switchPluginMutation,
} from "#queries/plugins";
import { llmPluginNote } from "#utils/llm";
import {
  type RequiresNotes,
  pluginGroups,
  pluginTree,
  requiresNotes,
} from "#utils/plugin-requires";
import { unusedPluginIds, usageNote } from "#utils/plugin-usage";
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

/** The line on a plugin's tile saying it needs the LLM features, in amber while that keeps it off. */
function LlmLine({ plugin, on }: { plugin: PluginInfo; on: boolean }) {
  const note = llmPluginNote(plugin.needsLlm, on, useLlmEnabled());
  if (!note) return null;
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-xs",
        note.warning ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground",
      )}
    >
      <SparklesIcon aria-hidden className="size-3.5 shrink-0" />
      {note.text}
    </p>
  );
}

/** Each plugin's usage by ID, or undefined while it's being read or couldn't be. */
type UsageById = ReadonlyMap<string, PluginUsage> | undefined;

/**
 * The line at the bottom of a tile saying how much data the plugin has, such as "12 files", or that
 * it has none, in amber when it keeps data but has none yet. Nothing until the usage is read.
 */
function UsageLine({ usage }: { usage: PluginUsage | undefined }) {
  if (!usage) return null;
  const note = usageNote(usage);
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-xs",
        note.unused && usage.keepsData
          ? "text-amber-700 dark:text-amber-400"
          : "text-muted-foreground",
      )}
    >
      <DatabaseIcon aria-hidden className="size-3.5 shrink-0" />
      {note.label}
    </p>
  );
}

/**
 * One plugin's tile: its icon, name and what it adds, with its switch. Clicking anywhere on the
 * tile flips it. A plugin that's on has its icon filled in. The last line says how much data it has.
 */
function PluginTile({
  plugin,
  plugins,
  usage,
}: {
  plugin: PluginInfo;
  plugins: PluginInfo[];
  usage: UsageById;
}) {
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
      <LlmLine plugin={plugin} on={shown} />
      <UsageLine usage={usage?.get(plugin.id)} />
      {flip.isError && <ErrorNote error={flip.error} />}
    </div>
  );
}

/** The tiles of some plugins, three across on wide screens. */
function TileGrid({
  shown,
  plugins,
  usage,
}: {
  shown: PluginInfo[];
  plugins: PluginInfo[];
  usage: UsageById;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {shown.map((plugin) => (
        <PluginTile key={plugin.id} plugin={plugin} plugins={plugins} usage={usage} />
      ))}
    </div>
  );
}

/**
 * The plugins' tiles: the plugins on their own first, then each plugin that others need in a
 * box of its own with those plugins, headed by its name.
 */
function PluginGrids({ plugins, usage }: { plugins: PluginInfo[]; usage: UsageById }) {
  const { alone, groups } = pluginGroups(pluginTree(plugins));
  return (
    <div className="flex flex-col gap-6">
      <TileGrid shown={alone} plugins={plugins} usage={usage} />
      {groups.map((group) => (
        <section
          key={group[0]?.id}
          aria-label={`${group[0]?.name} group`}
          className="bg-muted/40 flex flex-col gap-3 rounded-xl border border-dashed p-4"
        >
          <h3 className="text-sm font-medium">{group[0]?.name} and the plugins that need it</h3>
          <TileGrid shown={group} plugins={plugins} usage={usage} />
        </section>
      ))}
    </div>
  );
}

/** The buttons that show every plugin or only the ones without data, with how many there are. */
function UsageFilter({
  onlyUnused,
  setOnlyUnused,
  unused,
}: {
  onlyUnused: boolean;
  setOnlyUnused: (only: boolean) => void;
  unused: number | undefined;
}) {
  return (
    <div role="group" aria-label="Which plugins to show" className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant={onlyUnused ? "outline" : "default"}
        aria-pressed={!onlyUnused}
        onClick={() => setOnlyUnused(false)}
      >
        All plugins
      </Button>
      <Button
        size="sm"
        variant={onlyUnused ? "default" : "outline"}
        aria-pressed={onlyUnused}
        disabled={unused === undefined}
        onClick={() => setOnlyUnused(true)}
      >
        Without data{unused === undefined ? "" : ` (${unused})`}
      </Button>
    </div>
  );
}

/**
 * Each plugin's usage by ID, the IDs of the plugins without data and how many there are, once
 * they're read.
 */
function usageById(usage: PluginUsage[] | undefined) {
  if (!usage) return { byId: undefined, unused: undefined, count: undefined };
  const unused = unusedPluginIds(usage);
  return { byId: new Map(usage.map((u) => [u.id, u])), unused, count: unused.size };
}

/** The tiles of only the plugins without data, in one grid, or a note when every plugin has some. */
function UnusedTiles({
  plugins,
  unused,
  usage,
}: {
  plugins: PluginInfo[];
  unused: ReadonlySet<string>;
  usage: UsageById;
}) {
  if (unused.size === 0) return <EmptyNote>Every plugin has data.</EmptyNote>;
  return (
    <TileGrid shown={plugins.filter((p) => unused.has(p.id))} plugins={plugins} usage={usage} />
  );
}

/**
 * The plugins' tiles with the filter above them: every plugin, boxed by what they require, or only
 * the plugins without data in one grid, so the ones nobody uses are easy to find and switch off.
 */
function FilteredPlugins({ plugins }: { plugins: PluginInfo[] }) {
  const [onlyUnused, setOnlyUnused] = useState(false);
  const usage = useQuery(pluginUsageQuery);
  const { byId, unused, count } = usageById(usage.data?.plugins);
  // Only the plugins without data, once they're known; every plugin until then.
  const shownUnused = onlyUnused ? unused : undefined;
  return (
    <div className="flex flex-col gap-4">
      <UsageFilter onlyUnused={Boolean(shownUnused)} setOnlyUnused={setOnlyUnused} unused={count} />
      <ErrorNote error={usage.error} />
      {shownUnused ? (
        <UnusedTiles plugins={plugins} unused={shownUnused} usage={byId} />
      ) : (
        <PluginGrids plugins={plugins} usage={byId} />
      )}
    </div>
  );
}

/**
 * Settings' Plugins card: a grid of tiles, one for each plugin the backend has, each with its icon,
 * a switch that turns its pages and its backend routes on or off without a restart
 * (`docs/plugin-architecture.md`) and how much data it has. Plugins that depend on each other are
 * boxed together; **Without data** shows only the plugins with none.
 */
export function PluginsCard() {
  const plugins = useQuery(pluginsQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plugins</CardTitle>
        <CardDescription>
          Features that can be turned on or off. A plugin that's off keeps its saved data, but its
          pages and its backend routes are hidden until it's turned on again. Each tile says how
          much data the plugin has, so you can find the ones nobody uses.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <QueryResult query={plugins} pendingLabel="Reading plugins…">
          {(data) =>
            data.plugins.length === 0 ? (
              <EmptyNote>No plugins are installed yet.</EmptyNote>
            ) : (
              <FilteredPlugins plugins={data.plugins} />
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}
