import { PaletteIcon } from "lucide-react";
import { AppearanceSettings } from "#components/AppearanceSettings";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Appearance: its page in Settings, where the portfolio's colors, font and corners are picked
 * with a preview (`plugins/appearance/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "appearance",
  settings: { title: "Appearance", icon: PaletteIcon, component: AppearanceSettings },
};

export default manifest;
