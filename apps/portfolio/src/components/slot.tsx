import type { ComponentType } from "react";
import { portfolioPlugins } from "#utils/plugins.gen";
import type { PropsOf, SlotProps } from "#utils/slot-props";
import type { SlotId } from "#utils/slots.gen";
import { PluginBoundary } from "@servenup/shared/components/plugin-boundary";

/** A slot's own props: its ID, and what it hands its components when `SlotProps` lists it. */
type SlotElementProps<K extends SlotId> = { id: K } & (K extends keyof SlotProps
  ? SlotProps[K]
  : object);

/**
 * A place in the portfolio's pages that plugins add to. It draws, in order, what every plugin in
 * this build (those switched on in the pipeline, `plugins.gen.ts`) adds to the slot with this ID,
 * each in its own error boundary; with none, it draws nothing. Each ID is used once: `pnpm
 * plugins:gen` lists them in `utils/slots.gen.ts` for plugins to name (`docs/plugin-architecture.md`).
 */
export function Slot<K extends SlotId>({ id, ...props }: SlotElementProps<K>) {
  return portfolioPlugins.flatMap((manifest) => {
    const parts = (manifest.slots?.[id] ?? []) as ComponentType<PropsOf<K>>[];
    return parts.map((part, i) => {
      // Each part takes this slot's props; TypeScript can't follow K through the spread.
      const Part = part as ComponentType<object>;
      return (
        <PluginBoundary key={`${manifest.id}-${i}`} plugin={manifest.id}>
          <Part {...props} />
        </PluginBoundary>
      );
    });
  });
}
