import { TagsNavItem } from "#components/TagsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Tags: the Tags list and each tag's page (`src/routes/tags/`), Small Tags
 * (`src/routes/tags/small-tags/`) and the tag tools, Bulk tagging, Tag library, Tag pruning and Tag
 * descriptions (`src/routes/tags/tools/`), linked from the sidebar's Organize section
 * (`plugins/tags/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "tags",
  slots: {
    "sidebar.organize": [TagsNavItem],
  },
};

export default manifest;
