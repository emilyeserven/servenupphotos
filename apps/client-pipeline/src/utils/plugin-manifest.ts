import type { ComponentType } from "react";
import type { SlotId } from "@/constants/slots.gen";
import type { PropsOf } from "@/utils/slot-props";

/**
 * What a plugin's client-pipeline part adds to the pipeline, exported as the default of its
 * package's entry file. The pipeline loads it only while the plugin's switch in Settings is on
 * (`docs/plugin-architecture.md`).
 */
export interface PluginManifest {
  /** The plugin's folder name under plugins/, the same ID the backend lists it by. */
  id: string;
  /**
   * The components the plugin adds to each slot, in order. A slot is a place in the pipeline's
   * pages marked `<Slot id="…" />`; `SlotId` lists them all, and `SlotProps` what each passes.
   */
  slots?: { [K in SlotId]?: ComponentType<PropsOf<K>>[] };
}

/** Loads one plugin's manifest, as the generated plugin list names it. */
export type PluginLoader = () => Promise<{ default: PluginManifest }>;
