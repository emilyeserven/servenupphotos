import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { TripEditor } from "#components/trips/TripEditor";
import { NEW_TRIP_ID } from "#components/trips/TripsPanel";
import { useSessionData } from "#hooks/use-session-data";
import { tripLines } from "#queries/trip-lines";
import { photosBetween, type Trip, trips } from "#queries/trips";
import { lineDays } from "#utils/stale-trip-lines";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";

/** A new Trip with no name, days or legs yet. */
const NEW_TRIP: Trip = { id: "", name: "", start: "", end: "", legs: [], labels: [] };

/** One Trip's page, from the Trip Lines page's Trips tab: its name, days and legs, and its days' lines. */
export function TripPage({ id }: { id: string }) {
  const combined = useSessionData();
  const trip = trips(combined.data).find((t) => t.id === id);
  return (
    <Page
      wide
      title={trip?.name ?? "New Trip"}
      description="A Trip names a run of days, which the portfolio's Timeline shows beside them. Its legs, such as a ferry or a flight, are drawn on the map between its days, and its days' stories make up its Trip page."
      action={<BackToTrips />}
    >
      <GitHubGate>{() => <TripContent id={id} />}</GitHubGate>
    </Page>
  );
}

function BackToTrips() {
  return (
    <Button asChild variant="outline" size="sm">
      <Link to="/trips" search={{ tab: "trips" }}>
        <ArrowLeft />
        All Trips
      </Link>
    </Button>
  );
}

function TripContent({ id }: { id: string }) {
  const combined = useSessionData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and Trips…">
      {(data) => <TripDetail id={id} data={data} />}
    </QueryResult>
  );
}

/** The Trip the URL names, or a new one: its map, then its editor. */
function TripDetail({ id, data }: { id: string; data: CombinedData }) {
  const navigate = useNavigate();
  const all = trips(data);
  const trip = id === NEW_TRIP_ID ? NEW_TRIP : all.find((t) => t.id === id);
  if (!trip)
    return <p className="text-muted-foreground text-sm">There's no Trip with the ID “{id}”.</p>;
  const photos = shownPhotos(data);
  const days = lineDays(data);
  return (
    <TripEditor
      key={trip.id || NEW_TRIP_ID}
      trip={trip}
      others={all.filter((t) => t.id !== trip.id)}
      days={new Map(days.map((d) => [d.day, d]))}
      lines={tripLines(data)}
      countPhotos={(start, end) => photosBetween(photos, start, end)}
      onSaved={(saved) =>
        void navigate({ to: "/trips/trip/$id", params: { id: saved }, replace: true })
      }
      onRemoved={() => void navigate({ to: "/trips", search: { tab: "trips" } })}
    />
  );
}
