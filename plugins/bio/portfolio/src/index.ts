import { UserRoundIcon } from "lucide-react";
import { hasBio } from "virtual:bio";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Bio: the portfolio's Bio page (`src/routes/bio/`), and its link in the site menu while the bio has
 * any text or photos (`plugins/bio/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "bio",
  views: [
    {
      to: "/bio",
      label: "Bio",
      description: "About the photographer, with self-portraits and a few favorite photos.",
      icon: UserRoundIcon,
      hasContent: hasBio,
    },
  ],
};

export default manifest;
