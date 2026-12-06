import type { ReactNode } from "react";
import type { StripEnds } from "#components/trip-lines/StripEnds";
import { type TripLine, type TripSegment, type TripVisit, tripLines } from "#queries/trip-lines";
import { lineDays } from "#utils/stale-trip-lines";
import type { TripDay, TripPhoto } from "#utils/trip-days";
import { draftOf, type GapDraft, segmentsOf, walkingDraft } from "#utils/trip-gaps";
import { orderedPhotos } from "#utils/trip-order";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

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
  const parts = data ? storyLineDay(data) : undefined;
  return parts ? children(parts) : null;
}

/** The trip line editor's parts for the story day, if the combined lists have a day. */
function storyLineDay(data: CombinedData): StoryLineDay | undefined {
  const lines = tripLines(data);
  const day = storyDay(lineDays(data), lines);
  return day ? lineDayParts(day, lines.get(day.day)) : undefined;
}

/** The line as the editor holds it: the saved one, or else walking between every photo. */
function draftFor(ids: number[], line: TripLine | undefined): GapDraft {
  return line ? draftOf(ids, line.segments) : walkingDraft(ids);
}

/** The trip line editor's parts for a day and its saved line, if it has one. */
function lineDayParts(day: TripDay, line: TripLine | undefined): StoryLineDay {
  const photos = orderedPhotos(day.photos, line?.order);
  const ids = photos.map((photo) => photo.id);
  const draft = draftFor(ids, line);
  return { day, line, photos, draft, segments: segmentsOf(ids, draft), visits: line?.visits ?? [] };
}

/** The IDs of a day's first two photos, 0 for one that's missing, for parts around a break. */
export function storyAround(photos: TripPhoto[]): [number, number] {
  const ids = photos.map((photo) => photo.id);
  return [ids[0] ?? 0, ids[1] ?? 0];
}
