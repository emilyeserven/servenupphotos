import { Link } from "@tanstack/react-router";
import { Combine, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { CombineBar } from "#components/trips/CombineBar";
import { dayRange } from "#components/trips/day-range";
import { type DayLines, TripPreview } from "#components/trips/TripPreview";
import { tripLines } from "#queries/trip-lines";
import { photosBetween, type Trip, trips } from "#queries/trips";
import { lineDays } from "#utils/stale-trip-lines";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/** The ID in a Trip page's URL for a new Trip, not saved yet. */
export const NEW_TRIP_ID = "new";

/** The Trip Lines page's Trips tab: every Trip, newest first, each linking to its own page. */
export function TripsPanel({ data }: { data: CombinedData }) {
  const all = trips(data);
  const photos = shownPhotos(data);
  const dayLines = useMemo(() => dayLinesOf(data), [data]);
  // The IDs of the Trips picked to combine, or undefined while not combining.
  const [picked, setPicked] = useState<Set<string>>();
  const toggle = (id: string) => setPicked(toggled(picked ?? new Set(), id));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          A Trip names a run of days on the Timeline, adds the legs between them, such as a ferry or
          a flight, and gathers its days' stories into its Trip page.
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={picked !== undefined || all.length < 2}
            onClick={() => setPicked(new Set())}
          >
            <Combine />
            Combine Trips
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/trips/trip/$id" params={{ id: NEW_TRIP_ID }}>
              <Plus />
              New Trip
            </Link>
          </Button>
        </div>
      </div>
      {picked && (
        <CombineBar
          picked={all.filter((t) => picked.has(t.id))}
          all={all}
          onCancel={() => setPicked(undefined)}
        />
      )}
      {all.length === 0 && <EmptyNote>No Trips yet.</EmptyNote>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {all.map((trip) => (
          <li key={trip.id}>
            <TripCard
              trip={trip}
              photos={photosBetween(photos, trip.start, trip.end)}
              dayLines={dayLines}
              picked={picked && { on: picked.has(trip.id), toggle: () => toggle(trip.id) }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every day's line and photos, read once for all the Trips' previews. */
function dayLinesOf(data: CombinedData): DayLines {
  return { lines: tripLines(data), days: new Map(lineDays(data).map((d) => [d.day, d])) };
}

/** The set with the ID added, or taken out when it's there. */
function toggled(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** "2 labels: Korea, Japan"; "" with none. */
function labelsText(trip: Trip): string {
  if (trip.labels.length === 0) return "";
  return `Labels: ${trip.labels.map((l) => l.name).join(", ")}`;
}

/** "2 legs"; "No legs" with none. */
function legsText(n: number): string {
  if (n === 0) return "No legs";
  return count(n, "leg");
}

interface TripCardProps {
  trip: Trip;
  photos: number;
  /** Every day's line and photos, for the map preview of the Trip's lines. */
  dayLines: DayLines;
  /** While combining, whether it's picked and how to pick it; the card then picks rather than links. */
  picked?: { on: boolean; toggle: () => void };
}

const CARD_LINK = "hover:ring-ring block h-full w-full rounded-xl text-left hover:ring-2";

/** One Trip on the tab, linking to its page, or picking it while combining. */
function TripCard({ picked, ...props }: TripCardProps) {
  if (picked) {
    return (
      <button
        type="button"
        aria-pressed={picked.on}
        onClick={picked.toggle}
        className={`${CARD_LINK} ${picked.on ? "ring-primary ring-2" : ""}`}
      >
        <TripCardBody {...props} />
      </button>
    );
  }
  return (
    <Link to="/trips/trip/$id" params={{ id: props.trip.id }} className={CARD_LINK}>
      <TripCardBody {...props} />
    </Link>
  );
}

/** A Trip's name, days, photos and legs, its timeline labels, and a map preview of its lines. */
function TripCardBody({ trip, photos, dayLines }: Omit<TripCardProps, "picked">) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{trip.name}</CardTitle>
        <CardDescription className="flex flex-col gap-0.5">
          <span>{dayRange(trip.start, trip.end)}</span>
          <span>
            {count(photos, "photo")} · {legsText(trip.legs.length)}
          </span>
          {trip.labels.length > 0 && <span>{labelsText(trip)}</span>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TripPreview trip={trip} dayLines={dayLines} />
      </CardContent>
    </Card>
  );
}
