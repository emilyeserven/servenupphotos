import { SetMarker } from "#components/SetMarker";
import { SetHelp, SetSymbol } from "#components/SetSymbol";
import { photoSets } from "#utils/photo-sets";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Photo Sets: keeps each set's photos together as one marker on the portfolio's map at every zoom,
 * drawn as a photo with another stacked behind it, with its row in the map's key
 * (`plugins/photo-sets/docs/README.md`). While the plugin is off, the map draws their photos like any other.
 */
const manifest: PortfolioPluginManifest = {
  id: "photo-sets",
  map: {
    groups: photoSets,
    Marker: SetMarker,
    legend: { label: "Photo Set", Symbol: SetSymbol, Help: SetHelp },
  },
};

export default manifest;
