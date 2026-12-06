import type { TripLine } from "#queries/trip-lines";
import { dayOf } from "@servenup/client-pipeline/src/utils/timezone-shift";
import type {
  DayPhoto,
  PlannedShift,
} from "@servenup/client-pipeline/src/utils/timezone-shift-plan";

/** A hand-marked trip line the fix leaves out of date, and how. */
export interface TripLineEffect {
  day: string;
  /**
   * "leaves" when photos it goes through move off its day, "joins" when other photos move onto it,
   * and "order" when only the order of its photos changes.
   */
  kind: "leaves" | "joins" | "order";
}

/** The photo IDs on each day, in time order, for the times given. */
function idsByDay(entries: { id: number; time: string }[]): Map<string, number[]> {
  const byDay = new Map<string, number[]>();
  for (const { id, time } of entries.toSorted((a, b) => a.time.localeCompare(b.time))) {
    byDay.set(dayOf(time), [...(byDay.get(dayOf(time)) ?? []), id]);
  }
  return byDay;
}

/** Every photo with an ID, at its current time and at its time after the fix. */
function timesOf(photos: DayPhoto[], fixed: Map<string, string>) {
  const withId = photos.filter((photo) => photo.id !== undefined);
  const at = (time: (photo: DayPhoto) => string) =>
    withId.map((photo) => ({ id: photo.id as number, time: time(photo) }));
  return {
    now: idsByDay(at((photo) => photo.currentTime)),
    fixed: idsByDay(at((photo) => fixed.get(photo.photo.file.path) ?? photo.currentTime)),
  };
}

/** How the line's day changes: photos it goes through leave, others join, the order changes, or nothing. */
function lineEffect(line: TripLine, now: number[], fixed: number[]): TripLineEffect | null {
  const used = new Set(line.segments.flatMap((segment) => segment.photos));
  const kind = effectKind(used, now, fixed);
  return kind ? { day: line.day, kind } : null;
}

/** Which way the day's photos change for a line through the used ones; null when it isn't touched. */
function effectKind(
  used: Set<number>,
  now: number[],
  fixed: number[],
): TripLineEffect["kind"] | null {
  const onLine = (ids: number[]) => ids.filter((id) => used.has(id)).join();
  if (now.some((id) => used.has(id) && !fixed.includes(id))) return "leaves";
  if (fixed.some((id) => !now.includes(id))) return "joins";
  return onLine(now) === onLine(fixed) ? null : "order";
}

/** The days the changed photos are on now and after the fix. */
function touchedDays(plans: PlannedShift[]): string[] {
  const changed = plans.filter((plan) => plan.minutes !== 0);
  const days = changed.flatMap((plan) => [dayOf(plan.day.currentTime), dayOf(plan.fixedTime)]);
  return [...new Set(days)].toSorted();
}

/**
 * The hand-marked trip lines the fix leaves out of date: ones whose day gains or loses photos, and
 * ones whose photos would be taken in another order. `photos` is every dated photo, so the order
 * counts the ones the fix doesn't move too. Automatic lines are redrawn at every Commit.
 */
export function tripLineEffects(
  plans: PlannedShift[],
  photos: DayPhoto[],
  lines: Map<string, TripLine>,
): TripLineEffect[] {
  const times = timesOf(photos, new Map(plans.map((p) => [p.day.photo.file.path, p.fixedTime])));
  return touchedDays(plans)
    .map((day) => lines.get(day))
    .filter((line): line is TripLine => line !== undefined && !line.auto)
    .map((line) => lineEffect(line, times.now.get(line.day) ?? [], times.fixed.get(line.day) ?? []))
    .filter((effect): effect is TripLineEffect => effect !== null);
}
