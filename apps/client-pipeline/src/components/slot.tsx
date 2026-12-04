import { useQueries, useQuery } from "@tanstack/react-query";
import { Component, type ComponentType, type ReactNode } from "react";
import type { SlotId } from "@/constants/slots.gen";
import { pluginsQuery } from "@/queries/plugins";
import type { PluginLoader } from "@/utils/plugin-manifest";
import { pluginLoaders } from "@/utils/plugins.gen";

/** Keeps a plugin's broken component from taking the host page down with it: it shows nothing. */
class PluginBoundary extends Component<
  { plugin: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`The ${this.props.plugin} plugin failed to draw.`, error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The IDs of the plugins switched on in Settings that have client code, with their loaders. */
function useEnabledLoaders(loaders: Record<string, PluginLoader>): [string, PluginLoader][] {
  const plugins = useQuery({ ...pluginsQuery, enabled: Object.keys(loaders).length > 0 });
  return (plugins.data?.plugins ?? []).flatMap(({ id, enabled }): [string, PluginLoader][] => {
    const load = loaders[id];
    return enabled && load ? [[id, load]] : [];
  });
}

/** Every switched-on plugin's components for one slot, as [plugin ID, component] pairs. */
function useSlotParts(id: SlotId, loaders: Record<string, PluginLoader>) {
  const enabled = useEnabledLoaders(loaders);
  const manifests = useQueries({
    queries: enabled.map(([plugin, load]) => ({
      queryKey: ["plugin-manifest", plugin],
      queryFn: async () => (await load()).default,
      staleTime: Infinity,
    })),
  });
  return manifests.flatMap(({ data }): [string, ComponentType][] =>
    data ? (data.slots?.[id] ?? []).map((part) => [data.id, part]) : [],
  );
}

/**
 * A place in the pipeline's pages that plugins add to. It draws, in order, what every plugin
 * switched on in Settings adds to the slot with this ID, loading each plugin's code the first time
 * it's needed; with none on, it draws nothing. Each ID is used once: `pnpm plugins:gen` lists them
 * in `constants/slots.gen.ts` for plugins to name (`docs/plugin-architecture.md`).
 */
export function Slot({ id }: { id: SlotId }) {
  const parts = useSlotParts(id, pluginLoaders);
  return parts.map(([plugin, Part], i) => (
    <PluginBoundary key={`${plugin}-${i}`} plugin={plugin}>
      <Part />
    </PluginBoundary>
  ));
}
