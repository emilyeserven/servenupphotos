import type { ComponentType, ReactNode } from "react";
import type { SlotId } from "#constants/slots.gen";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import type { PropsOf, SlotProps } from "#utils/slot-props";
import { PluginBoundary } from "@servenup/shared/components/plugin-boundary";

/** Every switched-on plugin's components for one slot, as [plugin ID, component] pairs. */
function useSlotParts<K extends SlotId>(id: K) {
  return usePluginManifests().manifests.flatMap(
    (manifest): [string, ComponentType<PropsOf<K>>][] => {
      const parts = (manifest.slots?.[id] ?? []) as ComponentType<PropsOf<K>>[];
      return parts.map((part) => [manifest.id, part]);
    },
  );
}

/** Whether any switched-on plugin adds to the slot with this ID, such as to show a tab only then. */
export function useSlotFilled(id: SlotId): boolean {
  return useSlotParts(id).length > 0;
}

/**
 * A place in the pipeline's pages that plugins add to. It draws, in order, what every plugin
 * switched on in Settings adds to the slot with this ID, loading each plugin's code the first time
 * it's needed; with none on, it draws its `fallback`, or nothing. A slot that `SlotProps` lists
 * takes those props beside its ID and hands them on. Each ID is used once: `pnpm plugins:gen` lists them
 * in `constants/slots.gen.ts` for plugins to name (`docs/plugin-architecture.md`).
 */
export function Slot<K extends SlotId>({ id, fallback, ...props }: SlotElementProps<K>) {
  const parts = useSlotParts(id);
  if (parts.length === 0) return fallback;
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

/**
 * A slot's own props: its ID, what it draws when no plugin fills it, and what it hands its
 * components when `SlotProps` lists it.
 */
type SlotElementProps<K extends SlotId> = {
  id: K;
  fallback?: ReactNode;
} & (K extends keyof SlotProps ? SlotProps[K] : object);
