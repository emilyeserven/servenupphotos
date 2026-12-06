import { FaceEditor, FacePixelationCard } from "#components/FacePixelationCard";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Face Pixelation: the Photo page's Pixelate faces card, which finds faces on a photo in R2 or takes
 * boxes drawn over them and remakes every version with them hidden, and the same editor on an
 * unedited original's Pixelate the original card, which Raw vs Edited draws
 * (`plugins/face-pixelation/docs/README.md`). Remaking versions with the saved areas stays in the
 * host, so switching the plugin off never shows a hidden face again.
 */
const manifest: PluginManifest = {
  id: "face-pixelation",
  slots: {
    "photo-page.image": [FacePixelationCard],
    "raw-vs-edited.original-faces": [FaceEditor],
  },
};

export default manifest;
