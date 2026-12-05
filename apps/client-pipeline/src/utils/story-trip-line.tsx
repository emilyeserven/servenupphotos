import type { ReactNode } from "react";
import type { StripEnds } from "#components/trip-lines/strip-ends";
import { type TripLine, type TripSegment, type TripVisit, tripLines } from "#queries/trip-lines";
import { useCombinedData } from "#stores/combined-data";
import { lineDays } from "#utils/stale-trip-lines";
import type { TripDay, TripPhoto } from "#utils/trip-days";
import { draftOf, type GapDraft, segmentsOf, walkingDraft } from "#utils/trip-gaps";
import { orderedPhotos } from "#utils/trip-order";

// One day's trip line for the pipeline's Storybook stories (docs/storybook.md) of the trip line
// editor's parts, read from the combined lists.

/** Everything the trip line editor's parts take, for the saved day with the most stops. */
export interface StoryLineDay {
  /** The day, with its photos. */
  day: TripDay;
  /** Its saved trip line, if it has one. */
  line?: TripLine;
  /** The day's photos, in the line's order. */
  photos: TripPhoto[];
  /** The line as the editor holds it. */
  draft: GapDraft;
  /** The line's parts, between photos. */
  segments: TripSegment[];
  /** The stops along the line, such as a cafe. */
  visits: TripVisit[];
}

/** The day ends with nothing picked, for parts that offer picking them on the map. */
export const storyStripEnds: StripEnds = { onSpot: () => {}, onPick: () => {} };

/** The saved day with the most stops, or else the first day. */
function storyDay(days: TripDay[], lines: Map<string, TripLine>): TripDay | undefined {
  const stops = (day: TripDay) => lines.get(day.day)?.visits?.length ?? -1;
  return days.reduce<TripDay | undefined>(
    (best, day) => (!best || stops(day) > stops(best) ? day : best),
    undefined,
  );
}

/** Draws `children` with a saved trip line day, once the combined lists are read. */
export function StoryTripLineDay({ children }: { children: (day: StoryLineDay) => ReactNode }) {
  const { data } = useCombinedData();
  if (!data) return null;
  const lines = tripLines(data);
  const day = storyDay(lineDays(data), lines);
  if (!day) return null;
  const line = lines.get(day.day);
  const photos = orderedPhotos(day.photos, line?.order);
  const ids = photos.map((photo) => photo.id);
  const draft = line ? draftOf(ids, line.segments) : walkingDraft(ids);
  return children({
    day,
    line,
    photos,
    draft,
    segments: segmentsOf(ids, draft),
    visits: line?.visits ?? [],
  });
}
