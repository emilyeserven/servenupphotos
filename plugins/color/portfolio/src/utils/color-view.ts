import { Palette } from "lucide-react";
import type { PluginView } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * The Color page as the site menu and the homepage list it, a big tile between the Timeline and
 * the Grid, and as its placeholder card shows it while no photo has its colors and resized
 * versions saved.
 */
export const colorView: PluginView = {
  to: "/color",
  label: "Color",
  description: "Photos browsed by color and vividness.",
  icon: Palette,
  hasContent: true,
  main: true,
  order: 30,
};
