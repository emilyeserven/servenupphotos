import { ChangelogNavItem } from "#components/ChangelogNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Changelog: the page that lists the pull requests merged into the repository in Settings by day
 * (`src/routes/changelog/`, `plugins/changelog/docs/README.md`), linked from the sidebar's Configuration section.
 */
const manifest: PluginManifest = {
  id: "changelog",
  slots: {
    "sidebar.configuration": [ChangelogNavItem],
  },
};

export default manifest;
