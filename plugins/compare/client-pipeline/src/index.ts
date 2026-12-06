import { FileCompareButton, GalleryCompareButton } from "#components/CompareButton";
import { CompareCard } from "#components/CompareCard";
import { CompareNavItem } from "#components/CompareNavItem";
import { MoveMissingToUnselected } from "#components/MoveMissingToUnselected";
import { NearDuplicatesNote } from "#components/NearDuplicatesNote";
import { UnselectedMark } from "#components/UnselectedMark";
import { unselectedIds } from "#queries/compare";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Compare: compare groups, where photos are weighed head-to-head to pick which gets posted, with
 * Unselected Photos for the ones that didn't win (`src/routes/compare/`), Autogroup, where an LLM
 * suggests groups (`src/routes/compare/autogroup/`), the Compare button on the Gallery's tiles,
 * Photos in Flight and its drafts, the near duplicates note after a save, the Dashboard's Open
 * Compare sets card, and the Unselected mark (`plugins/compare/docs/README.md`). It tells the host which
 * photos are unselected, so its drafts lists and prompts leave them out.
 */
const manifest: PluginManifest = {
  id: "compare",
  slots: {
    "sidebar.pipeline": [CompareNavItem],
    "dashboard.cards": [CompareCard],
    "gallery.card-tools": [GalleryCompareButton],
    "gallery.photo-marks": [UnselectedMark],
    "in-flight.file-tools": [FileCompareButton],
    "in-flight.file-marks": [UnselectedMark],
    "drafts.tile-tools": [FileCompareButton],
    "missing-images.actions": [MoveMissingToUnselected],
    "photo-page.saved": [NearDuplicatesNote],
    "bulk-upload.saved": [NearDuplicatesNote],
  },
  hiddenPhotos: unselectedIds,
};

export default manifest;
