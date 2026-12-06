import { type LinkOptions, useParams, useSearch } from "@tanstack/react-router";
import { PART_LABELS } from "#components/trip-lines/TripDayPage";
import { NEW_TRIP_ID } from "#components/trips/TripsPanel";
import { trips } from "#queries/trips";
import { isDayPart } from "#utils/trip-lines-search";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { weekdayDate } from "@servenup/shared/utils/dates";

/**
 * The Trip Lines page's breadcrumb, which opens its Days tab, before the breadcrumbs of the pages
 * under it, since the sidebar's own trail doesn't list a plugin's pages.
 */
const TRIP_LINES = { title: "Trip Lines", link: { to: "/trips" } as LinkOptions };

/** The Trips tab's link, which the Trip Lines breadcrumb leaves out since it opens the Days tab. */
const TRIPS_TAB = { to: "/trips", search: { tab: "trips" } } as LinkOptions;

/** The Trip Lines page's breadcrumbs: its name, then Trips on its Trips tab. */
export const TripLinesCrumbs: RouteCrumbs = ({ children }) => {
  const tab = useSearch({ from: "/trips/", select: (s) => s.tab });
  return children(tab === "trips" ? [TRIP_LINES, { title: "Trips" }] : [{ title: "Trip Lines" }]);
};

/** A Trip's breadcrumbs: Trip Lines, the Trips tab, then the Trip's name, or "New Trip" for one not saved yet. */
export const TripCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/trips/trip/$id" });
  const combined = useCombinedData();
  const trip = trips(combined.data).find((t) => t.id === id);
  return children([
    TRIP_LINES,
    { title: "Trips", link: TRIPS_TAB },
    { title: tripTitle(id, trip?.name) },
  ]);
};

function tripTitle(id: string, name: string | undefined): string {
  if (id === NEW_TRIP_ID) return "New Trip";
  return name || id;
}

/** A day's breadcrumbs: Trip Lines, the day, linking to its first page, then the page open. */
export const TripDayCrumbs: RouteCrumbs = ({ children }) => {
  const { day, part } = useParams({ from: "/trips/$day/$part" });
  return children([
    TRIP_LINES,
    { title: weekdayDate(day), link: { to: "/trips/$day", params: { day } } as LinkOptions },
    { title: isDayPart(part) ? PART_LABELS[part] : part },
  ]);
};
