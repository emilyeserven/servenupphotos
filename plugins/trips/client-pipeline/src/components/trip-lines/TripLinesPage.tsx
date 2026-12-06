import { DayGrid } from "#components/trip-lines/DayGrid";
import { PlanDay } from "#components/trip-lines/PlanDay";
import { TripsPanel } from "#components/trips/TripsPanel";
import { useSessionData } from "#hooks/use-session-data";
import { tripLines } from "#queries/trip-lines";
import { lineDays, staleTripLines } from "#utils/stale-trip-lines";
import { useTripLinesSearch } from "#utils/trip-lines-search";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@servenup/client-pipeline/src/components/ui/tabs";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The Trip Lines page: each day's route, drawn on the portfolio's map. */
export function TripLinesPage() {
  return (
    <Page
      wide
      title="Trip Lines"
      description="The route of a day, drawn on the portfolio's map: walking from photo to photo in the order they were taken, and hops by train, subway, bus or car between. Trips name runs of days on the Timeline and add the ferries and flights between them. Each day's line is one JSON file, combined into TRIPSLINES.json, and Commit bakes them with their photos' spots into TRIPLINES.geo.json for the map."
    >
      <GitHubGate>{() => <Days />}</GitHubGate>
    </Page>
  );
}

/** The page once the photos and lines are read. */
function Days() {
  const combined = useSessionData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and trip lines…">
      {(data) => <DaysAndTrips data={data} />}
    </QueryResult>
  );
}

/** The days' lines, and the Trips that add the legs between days, each on a tab. */
function DaysAndTrips({ data }: { data: CombinedData }) {
  const { search, set } = useTripLinesSearch();
  return (
    <Tabs
      value={search.tab ?? "days"}
      onValueChange={(tab) => set({ tab: tab === "trips" ? "trips" : undefined })}
    >
      <TabsList>
        <TabsTrigger value="days">Days</TabsTrigger>
        <TabsTrigger value="trips">Trips</TabsTrigger>
      </TabsList>
      <TabsContent value="days">
        <DayCards data={data} />
      </TabsContent>
      <TabsContent value="trips">
        <TripsPanel data={data} />
      </TabsContent>
    </Tabs>
  );
}

/** Planning a day ahead, then every day a line can be marked for, each linking to its pages. */
function DayCards({ data }: { data: CombinedData }) {
  return (
    <div className="flex flex-col gap-4">
      <PlanDay />
      <DayList data={data} />
    </div>
  );
}

/** The days' cards, or a note when there are none yet. */
function DayList({ data }: { data: CombinedData }) {
  const days = lineDays(data);
  if (days.length === 0) {
    return <EmptyNote>No day has two or more photos at two or more exact spots yet.</EmptyNote>;
  }
  const stale = new Set(staleTripLines(data).map((s) => s.day));
  return <DayGrid days={days} lines={tripLines(data)} stale={stale} />;
}
