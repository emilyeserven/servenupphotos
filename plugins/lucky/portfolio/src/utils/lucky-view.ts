import { Dices } from "lucide-react";
import type { PluginView } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * The Lucky page as the site menu lists it, and as its placeholder card shows it while no photo
 * has resized versions to draw.
 */
export const luckyView: PluginView = {
  to: "/lucky",
  label: "Lucky",
  description:
    "A few rows of photos picked at random, from all of them or the ones the filters leave.",
  icon: Dices,
  hasContent: true,
};
