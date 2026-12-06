import { SiteSpotlightCard } from "#components/SiteSpotlightCard";
import { SiteSpotlightNavItem } from "#components/SiteSpotlightNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Site Spotlight: the page that picks the album each spotlight zone of the portfolio shows, with
 * each zone's focus spots (`src/routes/site-spotlight/`), its link in the sidebar's Publish
 * section, and the Site Spotlight card on the Dashboard (`plugins/site-spotlight/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "site-spotlight",
  slots: {
    "sidebar.publish": [SiteSpotlightNavItem],
    "dashboard.cards": [SiteSpotlightCard],
  },
};

export default manifest;
