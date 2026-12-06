import { Route } from "lucide-react";
import { MapTripToggles } from "#components/MapTripToggles";
import { MonthMaps, TripLinesButton } from "#components/TimelineMonthMaps";
import { RouteSketches, TimelineRouteSketch } from "#components/TimelineRouteSketch";
import { TripMapLayer } from "#components/TripLinesLayer";
import { TripLinesOptions } from "#components/TripLinesOptions";
import { TripMapLegend } from "#components/TripMapLegend";
import { TripStrips, tripStripPhotos } from "#components/TripStrips";
import { hiddenText } from "#utils/map-trips";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";
import { labelOn } from "@servenup/shared/utils/timeline-labels";

/**
 * Trips: each Trip's page (`src/routes/albums/trips/`, at the `/albums/trips/<id>` it claims), and
 * the Albums page's Trips section of strips linking to them (`docs/trip-pages.md`), and on the
 * Timeline each Trip's name beside its days, a sketch of each day's route and each month's trip
 * line maps, and on the Maps plugin's map the days' trip lines, with their key rows, display
 * options and the **Places** menu's **Trip** tab.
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
  mapLayer: {
    Layer: TripMapLayer,
    Legend: TripMapLegend,
    Options: TripLinesOptions,
    keptOnReset: ({ hiddenTrips }) => ({ hiddenTrips }),
    placesTab: {
      key: "trip",
      label: "Trip",
      Icon: Route,
      text: ({ hiddenTrips }) => hiddenText(hiddenTrips),
      set: ({ hiddenTrips }) => hiddenTrips.length > 0,
      Panel: MapTripToggles,
    },
  },
};

export default manifest;
