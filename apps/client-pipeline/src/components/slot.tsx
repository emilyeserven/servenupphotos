import { Component, type ComponentType, type ReactNode } from "react";
import type { SlotId } from "#constants/slots.gen";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import type { PropsOf, SlotProps } from "#utils/slot-props";

/**
 * Keeps a plugin's broken component, in a slot or on its Settings page, from taking the host page
 * down with it: it shows nothing.
 */
export class PluginBoundary extends Component<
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

/** Every switched-on plugin's components for one slot, as [plugin ID, component] pairs. */
function useSlotParts<K extends SlotId>(id: K) {
  return usePluginManifests().manifests.flatMap(
    (manifest): [string, ComponentType<PropsOf<K>>][] => {
      const parts = (manifest.slots?.[id] ?? []) as ComponentType<PropsOf<K>>[];
      return parts.map((part) => [manifest.id, part]);
    },
  );
}

/**
 * A place in the pipeline's pages that plugins add to. It draws, in order, what every plugin
 * switched on in Settings adds to the slot with this ID, loading each plugin's code the first time
 * it's needed; with none on, it draws nothing. A slot that `SlotProps` lists takes those props
 * beside its ID and hands them on. Each ID is used once: `pnpm plugins:gen` lists them
 * in `constants/slots.gen.ts` for plugins to name (`docs/plugin-architecture.md`).
 */
export function Slot<K extends SlotId>({ id, ...props }: SlotElementProps<K>) {
  const parts = useSlotParts(id);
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
