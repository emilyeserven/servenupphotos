import { MonthMaps, TripLinesButton } from "#components/TimelineMonthMaps";
import { RouteSketches, TimelineRouteSketch } from "#components/TimelineRouteSketch";
import { TripStrips, tripStripPhotos } from "#components/TripStrips";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";
import { labelOn } from "@servenup/shared/utils/timeline-labels";

/**
 * Trips: each Trip's page (`src/routes/albums/trips/`, at the `/albums/trips/<id>` it claims), and
 * the Albums page's Trips section of strips linking to them (`docs/trip-pages.md`), and on the
 * Timeline each Trip's name beside its days, a sketch of each day's route and each month's trip
 * line maps.
 */
const manifest: PortfolioPluginManifest = {
  id: "trips",
  albums: { photos: tripStripPhotos, Section: TripStrips },
  timeline: {
    Provider: RouteSketches,
    dayName: (day) => labelOn(day),
    DayEnd: TimelineRouteSketch,
    month: { option: "Open trip line maps", Button: TripLinesButton, Panel: MonthMaps },
  },
};

export default manifest;
