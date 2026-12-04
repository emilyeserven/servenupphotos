import type {
  TripFence,
  TripMode,
  TripPoint,
  TripSegment,
  TripTransitLine,
  TripVia,
  TripVisit,
  TransitLike,
  ViaBy,
} from "@/queries/trip-lines";
import type { TripLegRide } from "@/queries/trips";
import { breakEndsOf, breakSpots } from "@/utils/break-ends";
import { legLinesOf, withLegLines } from "@/utils/hop-legs";
import { walkPathsOf, walkViasOf, withStationWalks } from "@/utils/station-walks";
import { cutAtStopWays, cutGap } from "@/utils/stop-ways";
import { legLikesOf, withLegLikes } from "@/utils/transit-like";
import { groupsOf, splitAtGroups, withNames } from "@/utils/trip-groups";

/**
 * What happened between two photos taken one after the other: kept walking, a break (the line
 * stops, and starts again at the next photo), or a hop by train, subway, bus or car.
 */
export type Gap = "walk" | "break" | Exclude<TripMode, "walk">;

/** Where a via spot goes: after the day's start spot ("start"), or after a photo, by its ID. */
export type ViaKey = string;

/** A via spot as the editor holds it: where it is, and how a walk goes to and from it. */
export interface DraftVia extends TripPoint {
  by?: ViaBy;
}

/**
 * How the day can get from its start to the first photo, or from its last photo to its end: any gap
 * but a break or a wander.
 */
export type StartGap = Exclude<Gap, "break" | "wander">;

/** A path along streets, each point [longitude, latitude]. */
export type Path = [number, number][];

/** A day's trip line as the editor holds it: one gap between each two photos, and the day's ends. */
export interface GapDraft {
  gaps: Gap[];
  /** A spot with no photo the day starts from, such as the hotel. */
  start?: TripPoint;
  /**
   * How the day got from its start spot (or the trip stop before the first photo) to the first
   * photo, such as a bus from lunch; left out, it walked.
   */
  startGap?: StartGap;
  /**
   * How the day got from its last photo to its end spot, or the trip stops after that photo, when it
   * wasn't walked, such as a drive back to the station.
   */
  endGap?: StartGap;
  /** A spot with no photo the day ends at. */
  end?: TripPoint;
  /** The via spots after the start spot and after each photo, in order. */
  via?: Record<ViaKey, DraftVia[]>;
  /** Each segment's path along streets, by segmentKey, kept while the segment is unchanged. */
  paths?: Record<string, Path>;
  /**
   * The line each hop rode, by its leg key (`lib/hop-legs.ts`): the ID of the photo it starts from,
   * with a leg's number for each stretch after a trip stop on it. Kept with the hop's mode then: a
   * hop changed to another mode leaves it out.
   */
  lines?: Record<string, HopLine>;
  /**
   * The mode each transit hop (of unknown kind) is routed and drawn as, such as a car along the
   * roads, by its leg key; a hop left out is a straight dashed hop.
   */
  likes?: Record<string, TransitLike>;
  /**
   * The photos (by ID) that start a group of their own, such as the first photo in a new park; the
   * day's first photo always does. Each group is its own named line.
   */
  groups?: string[];
  /** Each group's name, by its first photo's ID. */
  names?: Record<string, string>;
  /** The trip stops along the route, such as restaurants, in the order added. */
  visits?: TripVisit[];
  /** The areas photos without an exact spot were taken in, in the order added. */
  fences?: TripFence[];
  /** The day's photo IDs in the order moved into by hand; none while they're as taken. */
  order?: number[];
  /**
   * Where the line left each area wandered, by the ID of the last photo there, such as a park's
   * gate; the line to the next photo starts there instead of at the photo.
   */
  exits?: Record<string, TripPoint>;
  /** Where the line entered each area wandered, by the ID of the first photo there. */
  entrances?: Record<string, TripPoint>;
  /**
   * Where the line before a break ends, such as the hotel at lunchtime, by the ID of the last photo
   * before the break; so each group around a break can have its own end.
   */
  breakEnds?: Record<string, TripPoint>;
  /** Where the line after a break starts, by the ID of the first photo after it. */
  breakStarts?: Record<string, TripPoint>;
}

/** The line a hop rode, and how the hop was travelled when it was picked. */
export interface HopLine {
  mode: Gap;
  line: TripTransitLine;
  /** The station it got on at, when not at the photo. */
  board?: TripPoint;
  /** The station it got off at, when not at the next photo. */
  alight?: TripPoint;
  /** The lines it rode in turn, when its route changed lines. */
  rides?: TripLegRide[];
}

/** One run of photos walked through, with the spots before, between and after them. */
interface Run {
  start?: TripPoint;
  photos: number[];
  via: TripVia[];
  end?: TripPoint;
}

/**
 * The via spots in the draft after key, as a segment lists them: its own, then the trip stops
 * put after that photo, so the line passes through them on the way to the next photo.
 */
function viaOf(draft: GapDraft, key: ViaKey): TripVia[] {
  const after = key === "start" ? {} : { after: Number(key) };
  const own = (draft.via?.[key] ?? []).map(({ latitude, longitude, by }) => ({
    ...after,
    latitude,
    longitude,
    ...(by && { by }),
  }));
  return [...own, ...visitVia(draft, key)];
}

/**
 * The trip stops put after photo key, or before the first photo for "start", as via spots that
 * stand for them.
 */
function visitVia(draft: GapDraft, key: ViaKey): TripVia[] {
  return (draft.visits ?? []).flatMap(({ after, first, latitude, longitude }, visit) => {
    if (key === "start") return first ? [{ latitude, longitude, visit }] : [];
    return !first && String(after) === key ? [{ after: after!, latitude, longitude, visit }] : [];
  });
}

/** How many points a run's line goes through. */
function runPoints({ start, photos, via, end }: Run): number {
  return photos.length + via.length + (start ? 1 : 0) + (end ? 1 : 0);
}

/** The run as a walking segment, when it has two or more points to draw. */
function walkSegment(run: Run): TripSegment[] {
  if (runPoints(run) < 2) return [];
  return [{ mode: "walk", photos: run.photos, ...withPoints(run) }];
}

/** The run's start and end spots and via spots, leaving out the ones it doesn't have. */
function withPoints({ start, end, via }: Pick<Run, "start" | "end" | "via">): Partial<TripSegment> {
  return { ...(start && { start }), ...(end && { end }), ...(via.length > 0 && { via }) };
}

/**
 * The first run: the first photo, after the start spot (or else the first trip stop put before it)
 * and its via spots when there is one.
 */
function firstRun(photos: number[], draft: GapDraft): Run {
  const start = draft.start ?? stopStart(draft);
  const via = start ? viaOf(draft, "start").filter((v) => !sameSpot(v, start)) : [];
  return { start, photos: photos.slice(0, 1), via };
}

/**
 * The hop from the day's start to the first photo, when it wasn't walked, such as a bus from the
 * trip stop before it; none otherwise.
 */
function startHop(run: Run, gap: StartGap | undefined): TripSegment[] {
  if (!gap || !run.start || run.photos.length === 0) return [];
  return [{ mode: gap, photos: run.photos, ...withPoints({ start: run.start, via: run.via }) }];
}

/**
 * Where the line starts on a day with no start spot: the first trip stop put before the first
 * photo, named, so the line runs from it; none when there is none.
 */
function stopStart(draft: GapDraft): TripPoint | undefined {
  const stop = draft.visits?.find((v) => v.first);
  return stop && { latitude: stop.latitude, longitude: stop.longitude, label: stop.name };
}

/** Whether two spots are at the same place. */
function sameSpot(a: TripPoint, b: TripPoint): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

/**
 * The draft loaded from a saved line, with its trip stops: a start spot that only stands for the
 * first trip stop put before the first photo, or an end spot that only stands for the last one put
 * after the last photo (`last`, by ID), isn't kept as a spot of its own.
 */
export function withStops<T extends Pick<GapDraft, "start" | "end" | "visits">>(
  draft: T,
  last?: number,
): T {
  return withoutStopEnd(withoutStopStart(draft), last);
}

/** The draft without a start spot that only stands for the first trip stop put before the first photo. */
function withoutStopStart<T extends Pick<GapDraft, "start" | "visits">>(draft: T): T {
  const stop = stopStart({ gaps: [], visits: draft.visits });
  if (!draft.start || !stop || !sameSpot(draft.start, stop)) return draft;
  const { start: _start, ...rest } = draft;
  return rest as T;
}

/** The draft without an end spot that only stands for the last trip stop put after photo last. */
function withoutStopEnd<T extends Pick<GapDraft, "end" | "visits">>(draft: T, last?: number): T {
  const stop = stopEnd(draft, last);
  if (!draft.end || !stop || !sameSpot(draft.end, stop)) return draft;
  const { end: _end, ...rest } = draft;
  return rest as T;
}

/**
 * The last run, ending at the end spot (or else the last trip stop put after the last photo) with
 * the last photo's via spots when there is one.
 */
function lastRun(run: Run, draft: GapDraft): Run {
  const last = run.photos.at(-1);
  const end = draft.end ?? stopEnd(draft, last);
  if (!end) return run;
  const via = viaOf(draft, String(last)).filter((v) => draft.end || !sameSpot(v, end));
  return { ...run, end, via: [...run.via, ...via] };
}

/**
 * Where the line ends on a day with no end spot: the last trip stop put after the day's last
 * photo, named, so the line runs to it; none when there is none.
 */
function stopEnd(draft: Pick<GapDraft, "visits">, last: number | undefined): TripPoint | undefined {
  if (last === undefined) return undefined;
  const stop = draft.visits?.findLast((v) => !v.first && v.after === last);
  return stop && { latitude: stop.latitude, longitude: stop.longitude, label: stop.name };
}

/** The hop from photo a to b, with its via spots; its line is put on once it's cut into legs. */
function hopSegment(draft: GapDraft, gap: Exclude<Gap, "walk" | "break">, a: number, b: number) {
  return { mode: gap, photos: [a, b], ...withPoints({ via: viaOf(draft, String(a)) }) };
}

/** The segments the gaps make between photos, taken one after the other, without their paths. */
function plainSegments(photos: number[], draft: GapDraft): TripSegment[] {
  const first = firstRun(photos, draft);
  const segments: TripSegment[] = startHop(first, draft.startGap);
  let run = segments.length > 0 ? { photos: [...first.photos], via: [] } : first;
  draft.gaps.forEach((gap, i) => {
    const [a, b] = [photos[i] as number, photos[i + 1] as number];
    if (gap === "walk") {
      run.via.push(...viaOf(draft, String(a)));
      run.photos.push(b);
      return;
    }
    const { end, start } = breakSpots(draft, gap, [a, b]);
    segments.push(...walkSegment({ ...run, ...(end && { end }) }));
    if (gap !== "break") segments.push(hopSegment(draft, gap, a, b));
    run = { ...(start && { start }), photos: [b], via: [] };
  });
  return [...segments, ...endSegments(run, draft)];
}

/**
 * The last run, and the way from its last photo to the day's end: walked on with the run, or else
 * its own hop from that photo, such as a drive back to the station.
 */
function endSegments(run: Run, draft: GapDraft): TripSegment[] {
  const tail = lastRun(run, draft);
  if (!draft.endGap || !tail.end || run.photos.length === 0) return walkSegment(tail);
  const via = tail.via.slice(run.via.length);
  const hop = {
    mode: draft.endGap,
    photos: run.photos.slice(-1),
    ...withPoints({ end: tail.end, via }),
  };
  return [...walkSegment(run), hop];
}

/** The point's coordinates, or null when there's none. */
function at(p: TripPoint | undefined): [number, number] | null {
  return p ? [p.latitude, p.longitude] : null;
}

/** The via spots that shape a segment's path: none for a hop with a line, which follows its track. */
function shapingVia(s: TripSegment): TripVia[] {
  return s.line ? [] : (s.via ?? []);
}

/**
 * What makes a segment's path: its mode (and the one a transit hop borrows), points and line, but not its spots' labels, nor the via
 * spots of a hop with a line, so adding one doesn't drop the line's track.
 */
export function segmentKey(s: TripSegment): string {
  const via = shapingVia(s).map((v) => [v.after ?? null, v.latitude, v.longitude, v.by ?? null]);
  const ride = [s.line?.id ?? null, at(s.board), at(s.alight)];
  return JSON.stringify([
    s.like ? [s.mode, s.like] : s.mode,
    at(s.start),
    s.photos,
    at(s.end),
    via,
    ride,
    at(s.from),
    at(s.to),
  ]);
}

/** The segment with its path from the draft, when it has one. */
function withPath(segment: TripSegment, draft: GapDraft): TripSegment {
  const path = draft.paths?.[segmentKey(segment)];
  return path ? { ...segment, path } : segment;
}

/** The spot under photo id in one of the draft's lists of area ends, as a segment field. */
function endField(
  field: "from" | "to",
  ends: Record<string, TripPoint> | undefined,
  id: number | undefined,
): Partial<TripSegment> {
  const point = ends?.[String(id)];
  return point ? { [field]: point } : {};
}

/** The segment with the exit and entrance it runs between, when the draft sets them. */
function withAreaEnds(segment: TripSegment, draft: GapDraft): TripSegment {
  if (segment.mode === "wander") return segment;
  return {
    ...segment,
    ...endField("from", draft.exits, segment.photos[0]),
    ...endField("to", draft.entrances, segment.photos.at(-1)),
  };
}

/** The segments the gaps make between photos, taken one after the other. */
export function segmentsOf(photos: number[], draft: GapDraft): TripSegment[] {
  const cut = cutAtStopWays(
    splitAtGroups(plainSegments(photos, draft), draft.groups).map((segment) =>
      withAreaEnds(segment, draft),
    ),
    draft.visits,
  );
  const plain = withLegLikes(withLegLines(cut, draft.lines), draft.likes);
  return withNames(
    plain.map((segment) => withStationWalks(withPath(segment, draft), draft)),
    photos,
    draft,
  );
}

/** Whether a and b are next to each other, in that order, in the segment's photos. */
function joins(segment: TripSegment, a: number, b: number): boolean {
  const i = segment.photos.indexOf(a);
  return i !== -1 && segment.photos[i + 1] === b;
}

/** The gap between photos a and b in the saved segments: their segment's mode, or a break. */
function gapIn(segments: TripSegment[], a: number, b: number): Gap {
  const segment = segments.find((s) => joins(s, a, b));
  return (segment?.mode ?? cutGap(segments, a, b) ?? "break") as Gap;
}

/**
 * The day's spots with no photo: the first segment's start and the last one's end, unless that
 * segment starts after the first photo or ends before the last, at a break.
 */
function dayEnds(photos: number[], segments: TripSegment[]): Pick<GapDraft, "start" | "end"> {
  const [first, last] = [segments[0], segments.at(-1)];
  const starts = first?.photos[0] ?? photos[0];
  const ends = last?.photos.at(-1) ?? photos.at(-1);
  return {
    start: starts === photos[0] ? first?.start : undefined,
    end: ends === photos.at(-1) ? last?.end : undefined,
  };
}

/** The segments' via spots, by what they come after. */
function viaByKey(segments: TripSegment[]): Record<ViaKey, DraftVia[]> {
  const out: Record<ViaKey, DraftVia[]> = {};
  const own = segments.flatMap((s) => s.via ?? []).filter((v) => v.visit === undefined);
  for (const { after, latitude, longitude, by } of own) {
    const key = after === undefined ? "start" : String(after);
    out[key] = [...(out[key] ?? []), { latitude, longitude, ...(by && { by }) }];
  }
  return out;
}

/** The segments' paths along streets, by segmentKey, and their station walks', by walkPathKey. */
export function pathsOf(segments: TripSegment[]): Record<string, Path> {
  const routed = segments.filter((s) => s.path && s.path.length >= 2);
  const own = Object.fromEntries(routed.map((s) => [segmentKey(s), s.path as Path]));
  return { ...own, ...walkPathsOf(segments) };
}

/** The exits and entrances of the areas wandered that the segments run between. */
function areaEndsOf(segments: TripSegment[]): Pick<GapDraft, "exits" | "entrances"> {
  const exits = segments.flatMap((s) => (s.from ? [[String(s.photos[0]), s.from] as const] : []));
  const entrances = segments.flatMap((s) =>
    s.to ? [[String(s.photos.at(-1)), s.to] as const] : [],
  );
  return { exits: Object.fromEntries(exits), entrances: Object.fromEntries(entrances) };
}

/** A saved trip line's segments as gaps between the photos, taken one after the other. */
export function draftOf(photos: number[], segments: TripSegment[]): GapDraft {
  const gaps = photos.slice(1).map((b, i) => gapIn(segments, photos[i] as number, b));
  const lines = legLinesOf(segments);
  const via = { ...viaByKey(segments), ...walkViasOf(segments) };
  return {
    gaps,
    ...dayEnds(photos, segments),
    ...breakEndsOf(photos, gaps, segments),
    ...startGapOf(segments),
    ...endGapOf(segments),
    via,
    paths: pathsOf(segments),
    lines,
    likes: legLikesOf(segments),
    ...groupsOf(segments),
    ...areaEndsOf(segments),
  };
}

/** How the saved line got from its start to the first photo, when it wasn't walked. */
function startGapOf(segments: TripSegment[]): Pick<GapDraft, "startGap"> {
  const first = segments.find((s) => s.photos.length > 0);
  if (!first?.start || first.mode === "walk" || first.mode === "wander") return {};
  return { startGap: first.mode };
}

/**
 * How the saved line got from its last photo to its end, when it wasn't walked: the segment from that
 * photo alone to an end spot.
 */
function endGapOf(segments: TripSegment[]): Pick<GapDraft, "endGap"> {
  const last = segments.findLast((s) => s.photos.length > 0);
  if (!last?.end || last.start || last.photos.length !== 1) return {};
  if (last.mode === "walk" || last.mode === "wander") return {};
  return { endGap: last.mode };
}

/** The draft with every gap kept walking: one line through all the photos. */
export function walkingDraft(photos: number[]): GapDraft {
  return { gaps: photos.slice(1).map(() => "walk") };
}

/** The gap index of the way from the day's last photo to its end. */
export const END_GAP = -2;

/**
 * The draft with gap index changed; index -1 is the way from the day's start to its first photo,
 * and END_GAP the way from its last photo to its end.
 */
export function withGap(draft: GapDraft, index: number, gap: Gap): GapDraft {
  if (index === -1) return withStartGap(draft, gap);
  if (index === END_GAP) return withEndGap(draft, gap);
  return { ...draft, gaps: draft.gaps.map((g, i) => (i === index ? gap : g)) };
}

/** The draft with the way from its start to the first photo set; walking (or a break) leaves it out. */
function withStartGap({ startGap: _was, ...draft }: GapDraft, gap: Gap): GapDraft {
  return gap === "walk" || gap === "break" || gap === "wander"
    ? draft
    : { ...draft, startGap: gap };
}

/** The draft with the way from its last photo to its end set; walking leaves it out. */
function withEndGap({ endGap: _was, ...draft }: GapDraft, gap: Gap): GapDraft {
  return gap === "walk" || gap === "break" || gap === "wander" ? draft : { ...draft, endGap: gap };
}

/** The keys of a draft that hold a list, such as its visits or its fences. */
type ListKey = {
  [K in keyof GapDraft]-?: NonNullable<GapDraft[K]> extends unknown[] ? K : never;
}[keyof GapDraft];

/** The type of one item in the draft's list under key. */
type ItemOf<K extends ListKey> = NonNullable<GapDraft[K]> extends (infer T)[] ? T : never;

/** The draft with the item added to the end of its list under key. */
export function withItem<K extends ListKey>(draft: GapDraft, key: K, item: ItemOf<K>): GapDraft {
  const list: ItemOf<K>[] = [...((draft[key] ?? []) as ItemOf<K>[]), item];
  return { ...draft, [key]: list };
}

/** The draft with item i of its list under key changed, or removed for null. */
export function changedItem<K extends ListKey>(
  draft: GapDraft,
  key: K,
  i: number,
  item: ItemOf<K> | null,
): GapDraft {
  const list = ((draft[key] ?? []) as ItemOf<K>[]).flatMap((old, n) => {
    if (n !== i) return [old];
    return item ? [item] : [];
  });
  return { ...draft, [key]: list };
}
