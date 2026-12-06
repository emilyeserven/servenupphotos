import { SmartAlbumCard } from "#components/SmartAlbumCard";
import { SmartMark } from "#components/SmartMark";
import { smartAlbumsPicker } from "#queries/smart-albums";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Smart Albums: an album's Photos tab starts with its Smart Album card, where rules pick its photos,
 * and the Albums list marks each Smart Album. The pages, counts and Gallery filters see the photos
 * the rules match (`plugins/smart-albums/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "smart-albums",
  slots: {
    "album-page.photos": [SmartAlbumCard],
    "albums-list.marks": [SmartMark],
  },
  albumPicker: smartAlbumsPicker,
};

export default manifest;
