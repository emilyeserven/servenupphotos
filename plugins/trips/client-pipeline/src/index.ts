import { tripLinesAttentionRows } from "#components/TripLinesAttention";
import { TripLineShiftNotes } from "#components/TripLineShiftNotes";
import { TripsNavItem } from "#components/TripsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Trips: the Trip Lines page (`src/routes/trips/`), where each day's line on the portfolio's map is
 * marked and Trips name runs of days, with its link in the sidebar's Organize section; the
 * Dashboard's Needs attention row for trip lines out of date; and the Timezone Shift card's notes
 * on the trip lines a fix touches (`plugins/trips/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "trips",
  slots: {
    "sidebar.organize": [TripsNavItem],
    "timezone-shift.notes": [TripLineShiftNotes],
  },
  attentionRows: tripLinesAttentionRows,
};

export default manifest;
