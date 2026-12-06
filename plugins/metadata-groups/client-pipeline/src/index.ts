import { MetadataGroupsNavItem } from "#components/MetadataGroupsNavItem";
import { metaGroupsFor, takenNamesFor } from "#utils/shared-groups";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Metadata Groups: named groups of the photos' camera, lens, focal length, aperture, exposure and
 * ISO values (`src/routes/metadata-groups/`, `plugins/metadata-groups/docs/README.md`), linked from the sidebar's
 * Configuration section. The Gallery's Grid filters list its groups, and the tag and album prompts
 * keep their names from being suggested.
 */
const manifest: PluginManifest = {
  id: "metadata-groups",
  slots: {
    "sidebar.configuration": [MetadataGroupsNavItem],
  },
  metaGroups: metaGroupsFor,
  takenNames: takenNamesFor,
};

export default manifest;
