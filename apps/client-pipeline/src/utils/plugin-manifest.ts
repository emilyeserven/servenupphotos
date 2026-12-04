import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { SlotId } from "#constants/slots.gen";
import type { PropsOf } from "#utils/slot-props";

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
  /**
   * The plugin's own page in Settings, listed in Settings' side navigation after the pipeline's own
   * while the plugin is on, at `/settings/<plugin ID>`. Leave it out when the plugin has no settings.
   */
  settings?: PluginSettings;
}

/** A plugin's page in Settings. */
export interface PluginSettings {
  /** Its name in Settings' side navigation, usually the plugin's name. */
  title: string;
  /** The icon left of its name. */
  icon: LucideIcon;
  /** Draws the page's cards. */
  component: ComponentType;
}

/** Loads one plugin's manifest, as the generated plugin list names it. */
export type PluginLoader = () => Promise<{ default: PluginManifest }>;
