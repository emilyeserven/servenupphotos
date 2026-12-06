import { Link } from "@tanstack/react-router";
import { RouteIcon } from "lucide-react";
import { useMemo } from "react";
import { tripLines } from "#queries/trip-lines";
import { type TripLineEffect, tripLineEffects } from "#utils/time-shift-lines";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";
import { readableDay } from "@servenup/client-pipeline/src/utils/timezone-shift";

/**
 * What a Timezone Shift fix does to trip lines: automatic ones are redrawn at the next Commit, and
 * each hand-marked one it leaves out of date gets a note with a link to redo it.
 */
export function TripLineShiftNotes({ plans, photos }: PropsOf<"timezone-shift.notes">) {
  const { data } = useCombinedData();
  const effects = useMemo(
    () => (data ? tripLineEffects(plans, photos, tripLines(data)) : []),
    [data, plans, photos],
  );
  return (
    <>
      <li className="flex gap-2">
        <RouteIcon className="mt-0.5 size-3.5 shrink-0" />
        <span>
          Trip Lines puts the photos on their new days, and automatic trip lines are redrawn in the
          new order at the next Commit.
        </span>
      </li>
      {effects.map((effect) => (
        <TripLineNote key={effect.day} effect={effect} />
      ))}
    </>
  );
}

/** What the fix does to a hand-marked trip line, by how its day changes. */
const TRIP_LINE_NOTES: Record<TripLineEffect["kind"], string> = {
  leaves:
    "Photos it goes through move off that day, so Needs Attention will list it as out of date until it's redone.",
  joins:
    "Photos move onto that day; any with an exact spot aren't on the line, so Needs Attention will list it until it's redone.",
  order:
    "Its photos would be taken in another order, which Needs Attention doesn't catch, so check the line by hand.",
};

/** A hand-marked trip line the fix leaves out of date, with a link to redo it. */
function TripLineNote({ effect }: { effect: TripLineEffect }) {
  const what = TRIP_LINE_NOTES[effect.kind];
  return (
    <li className="flex gap-2 text-amber-700 dark:text-amber-400">
      <RouteIcon className="mt-0.5 size-3.5 shrink-0" />
      <span>
        The trip line for{" "}
        <Link
          to="/trips/$day/$part"
          params={{ day: effect.day, part: "route" }}
          className="underline"
        >
          {readableDay(effect.day)}
        </Link>{" "}
        was marked by hand. {what}
      </span>
    </li>
  );
}
