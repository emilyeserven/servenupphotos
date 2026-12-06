import type { ReactNode } from "react";
import { type TripLine, tripLines } from "#queries/trip-lines";
import { type Trip, trips } from "#queries/trips";
import { lineDays } from "#utils/stale-trip-lines";
import type { TripDay } from "#utils/trip-days";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

// The Trips and their days for the pipeline's Storybook stories (docs/storybook.md) of the Trip
// editor's parts, read from the combined lists.

/** Everything the Trip editor's parts take, for the first Trip with legs. */
export interface StoryTrip {
  /** The first Trip with legs, such as a train between two cities. */
  trip: Trip;
  /** Every Trip. */
  all: Trip[];
  /** The trip line days, by day. */
  days: Map<string, TripDay>;
  /** The trip lines, by day. */
  lines: Map<string, TripLine>;
  /** The combined lists they're read from. */
  data: CombinedData;
}

/** The trip's days, from its first to its last. */
export function tripDates(trip: Trip): string[] {
  const dates: string[] = [];
  for (
    let day = new Date(`${trip.start}T00:00:00Z`);
    day <= new Date(`${trip.end}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + 1)
  ) {
    dates.push(day.toISOString().slice(0, 10));
  }
  return dates;
}

/** Draws `children` with the first Trip with legs, once the combined lists are read. */
export function StoryTripData({ children }: { children: (trip: StoryTrip) => ReactNode }) {
  const { data } = useCombinedData();
  if (!data) return null;
  const all = trips(data);
  const trip = all.find((t) => t.legs.length > 0) ?? all[0];
  if (!trip) return null;
  const days = new Map(lineDays(data).map((day) => [day.day, day]));
  return children({ trip, all, days, lines: tripLines(data), data });
}
