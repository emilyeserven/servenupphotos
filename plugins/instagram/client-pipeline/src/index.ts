import { instagramAttentionRows } from "#components/InstagramAttentionLabel";
import { InstagramCard } from "#components/InstagramCard";
import { InstagramNavItem } from "#components/InstagramNavItem";
import { instagramPhotoFiles } from "#queries/instagram";
import { daysById } from "#utils/instagram-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type {
  PlannedPostDays,
  PluginManifest,
} from "@servenup/client-pipeline/src/utils/plugin-manifest";

/** The last data plannedPostDays read and what it gave, so the same data gives the same days. */
let lastDays: { data: CombinedData | undefined; days: PlannedPostDays } | undefined;

/** Each photo's day on the Instagram calendar, for the Photo page's Social media posts. */
function plannedPostDays(data: CombinedData | undefined): PlannedPostDays {
  if (!lastDays || lastDays.data !== data) {
    const days = daysById(instagramPhotoFiles(data));
    lastDays = { data, days: { platform: "instagram", where: "the Instagram calendar", days } };
  }
  return lastDays.days;
}

/**
 * Instagram: the Instagram page (`src/routes/instagram/`), a calendar that plans one photo a day
 * with a preview of the feed's grid, and Planned Posts (`/instagram/planned`), linked from the
 * sidebar's Publish section; the Dashboard's Next on Instagram card and its Needs attention row;
 * and each photo's day on the Photo page's Social media posts (`plugins/instagram/docs/README.md`). The days and
 * Grid Anchors are kept in the plugin's own instagram files, never in the photo files.
 */
const manifest: PluginManifest = {
  id: "instagram",
  slots: {
    "sidebar.publish": [InstagramNavItem],
    "dashboard.cards": [InstagramCard],
  },
  attentionRows: instagramAttentionRows,
  plannedPostDays,
};

export default manifest;
