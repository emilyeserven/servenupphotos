import { groups } from "#utils/groups";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Metadata Groups: the named groups of camera, lens, focal length, aperture, exposure and ISO
 * values that the Grid's filters and Numbers list (`plugins/metadata-groups/docs/README.md`). With the plugin
 * off, they list none.
 */
const manifest: PortfolioPluginManifest = {
  id: "metadata-groups",
  metaGroups: groups,
};

export default manifest;
