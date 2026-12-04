import type { TripPoint, TripSegment, TripVia } from "@/queries/trip-lines";
import { type WalkEnd, walkKey } from "@/utils/station-walks";
import type { TripPhoto } from "@/utils/trip-days";
import type { GapDraft, ViaKey } from "@/utils/trip-gaps";

/** A point as [longitude, latitude], as GeoJSON writes it. */
export type LngLat = [number, number];

/**
 * A point a segment's line goes through, and where a via spot added right after it goes: the list
 * of via spots after `key`, at `index + 1` (an anchor, a start spot or photo, has index -1).
 */
export interface LinePoint {
  at: LngLat;
  key: ViaKey;
  index: number;
}

function lngLat(p: TripPoint | TripPhoto | TripVia): LngLat {
  return [p.longitude, p.latitude];
}

/** The via spots after key, as line points. */
function viaPoints(via: TripVia[], key: ViaKey, after: number | undefined): LinePoint[] {
  const mine = via.filter((v) => v.after === after);
  return mine.map((v, index) => ({ at: lngLat(v), key, index }));
}

/** The start spot and its via spots, as line points. */
function startPoints(segment: TripSegment): LinePoint[] {
  if (!segment.start) return [];
  const anchor = { at: lngLat(segment.start), key: "start", index: -1 };
  return [anchor, ...viaPoints(segment.via ?? [], "start", undefined)];
}

/** A photo and its via spots, as line points; none when the photo isn't on the day. */
function photoPoints(segment: TripSegment, id: number, byId: Map<number, TripPhoto>): LinePoint[] {
  const photo = byId.get(id);
  if (!photo) return [];
  const key = String(id);
  const at = lngLat(areaEnd(segment, id) ?? photo);
  return [{ at, key, index: -1 }, ...viaPoints(segment.via ?? [], key, id)];
}

/**
 * The spot drawn instead of photo id: the exit of the area the segment's first photo is in, or the
 * entrance of the area its last one is in, when set (as after wandering a park); none otherwise.
 */
function areaEnd(segment: TripSegment, id: number): TripPoint | undefined {
  if (id === segment.photos[0] && segment.from) return segment.from;
  return id === segment.photos.at(-1) ? segment.to : undefined;
}

/** The end spot, as a line point; nothing comes after it. */
function endPoints(segment: TripSegment): LinePoint[] {
  return segment.end ? [{ at: lngLat(segment.end), key: "end", index: -1 }] : [];
}

/** The points the segment's line goes through, in order: its start, its photos, its via spots, its end. */
export function linePoints(segment: TripSegment, byId: Map<number, TripPhoto>): LinePoint[] {
  const photos = segment.photos.flatMap((id) => photoPoints(segment, id, byId));
  return [...startPoints(segment), ...photos, ...endPoints(segment)];
}

/** How far p is from the line from a to b, in degrees with longitude scaled to the latitude. */
function distanceToLeg(p: LngLat, a: LngLat, b: LngLat): number {
  const scale = Math.cos((p[1] * Math.PI) / 180);
  const [ax, ay, bx, by, px, py] = [a[0] * scale, a[1], b[0] * scale, b[1], p[0] * scale, p[1]];
  const length = (bx - ax) ** 2 + (by - ay) ** 2;
  const t =
    length === 0
      ? 0
      : Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length));
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)));
}

/** A station walk's points: from x through its via spots after key to y. */
function walkPoints(key: ViaKey, x: LngLat, via: TripPoint[], y: LngLat): LinePoint[] {
  const mid = via.map((v, index) => ({ at: lngLat(v), key, index }));
  return [{ at: x, key, index: -1 }, ...mid, { at: y, key, index: via.length }];
}

/**
 * The walks of a hop with a line picked, as point lists: from its first photo to the station it
 * got on at, and from the station it got off at to its last photo. Its ride follows the line's
 * track, so a via spot never goes on that.
 */
function stationWalkPoints(
  segment: TripSegment,
  byId: Map<number, TripPhoto>,
  draft: GapDraft,
): LinePoint[][] {
  const [a, b] = segment.photos.map((id) => byId.get(id));
  if (!a || !b) return [];
  const vias = (end: WalkEnd) => draft.via?.[walkKey(end, a.id)] ?? [];
  const walk = (end: WalkEnd, x?: LngLat, y?: LngLat) =>
    x && y ? [walkPoints(walkKey(end, a.id), x, vias(end), y)] : [];
  const station = (p?: TripPoint) => (p ? lngLat(p) : undefined);
  return [
    ...walk("board", lngLat(a), station(segment.board)),
    ...walk("alight", station(segment.alight), lngLat(b)),
  ];
}

/** The point lists the segments' lines go through where a via spot can go. */
function shapeable(segments: TripSegment[], byId: Map<number, TripPhoto>, draft: GapDraft) {
  return segments.flatMap((segment) =>
    segment.line ? stationWalkPoints(segment, byId, draft) : [linePoints(segment, byId)],
  );
}

/** The point a leg starts at for each leg of the lines a via spot can go on, with how far p is from it. */
function legs(lines: LinePoint[][], p: LngLat) {
  return lines.flatMap((points) =>
    points.slice(1).map((b, i) => {
      const a = points[i] as LinePoint;
      return { from: a, distance: distanceToLeg(p, a.at, b.at) };
    }),
  );
}

/**
 * The draft with a via spot at point, put in the leg of the drawn lines nearest it, so the line
 * bends through it there; the draft as it was when no line is drawn.
 */
export function withVia(
  draft: GapDraft,
  segments: TripSegment[],
  photos: TripPhoto[],
  point: TripPoint,
): GapDraft {
  const byId = new Map(photos.map((photo) => [photo.id, photo]));
  const nearest = legs(shapeable(segments, byId, draft), lngLat(point)).toSorted(
    (x, y) => x.distance - y.distance,
  )[0];
  if (!nearest) return draft;
  const { key, index } = nearest.from;
  const list = [...(draft.via?.[key] ?? [])];
  list.splice(index + 1, 0, { latitude: point.latitude, longitude: point.longitude });
  return { ...draft, via: { ...draft.via, [key]: list } };
}

/** The draft with via spot index after key moved to point, or removed when point is null. */
export function movedVia(
  draft: GapDraft,
  key: ViaKey,
  index: number,
  point: TripPoint | null,
): GapDraft {
  const list = (draft.via?.[key] ?? []).flatMap((v, i) =>
    i !== index ? [v] : point ? [{ ...point, ...(v.by && { by: v.by }) }] : [],
  );
  return { ...draft, via: { ...draft.via, [key]: list } };
}
