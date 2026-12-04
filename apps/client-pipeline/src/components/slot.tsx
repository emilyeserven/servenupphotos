import { useQueries, useQuery } from "@tanstack/react-query";
import { Component, type ComponentType, type ReactNode } from "react";
import type { SlotId } from "@/constants/slots.gen";
import { pluginsQuery } from "@/queries/plugins";
import type { PluginLoader } from "@/utils/plugin-manifest";
import { pluginLoaders } from "@/utils/plugins.gen";
import type { PropsOf, SlotProps } from "@/utils/slot-props";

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
function useSlotParts<K extends SlotId>(id: K, loaders: Record<string, PluginLoader>) {
  const enabled = useEnabledLoaders(loaders);
  const manifests = useQueries({
    queries: enabled.map(([plugin, load]) => ({
      queryKey: ["plugin-manifest", plugin],
      queryFn: async () => (await load()).default,
      staleTime: Infinity,
    })),
  });
  return manifests.flatMap(({ data }): [string, ComponentType<PropsOf<K>>][] => {
    const parts = (data?.slots?.[id] ?? []) as ComponentType<PropsOf<K>>[];
    return parts.map((part) => [data!.id, part]);
  });
}

/**
 * A place in the pipeline's pages that plugins add to. It draws, in order, what every plugin
 * switched on in Settings adds to the slot with this ID, loading each plugin's code the first time
 * it's needed; with none on, it draws nothing. A slot that `SlotProps` lists takes those props
 * beside its ID and hands them on. Each ID is used once: `pnpm plugins:gen` lists them
 * in `constants/slots.gen.ts` for plugins to name (`docs/plugin-architecture.md`).
 */
export function Slot<K extends SlotId>({ id, ...props }: SlotElementProps<K>) {
  const parts = useSlotParts(id, pluginLoaders);
  return parts.map(([plugin, part], i) => {
    // Each part takes this slot's props; TypeScript can't follow K through the spread.
    const Part = part as ComponentType<object>;
    return (
      <PluginBoundary key={`${plugin}-${i}`} plugin={plugin}>
        <Part {...props} />
      </PluginBoundary>
    );
  });
}

/** A slot's own props: its ID, and what it hands its components when `SlotProps` lists it. */
type SlotElementProps<K extends SlotId> = { id: K } & (K extends keyof SlotProps
  ? SlotProps[K]
  : object);
