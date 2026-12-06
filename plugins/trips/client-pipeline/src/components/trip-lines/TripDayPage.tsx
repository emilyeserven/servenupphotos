import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { DayEditor, type EditorPart } from "#components/trip-lines/DayEditor";
import { StoryCard } from "#components/trip-story/StoryCard";
import { useSessionData } from "#hooks/use-session-data";
import { tripLines } from "#queries/trip-lines";
import { tripStories } from "#queries/trip-stories";
import { trips } from "#queries/trips";
import { lineDays } from "#utils/stale-trip-lines";
import { plannedDay, type TripDay } from "#utils/trip-days";
import { type DayPart, DAY_PARTS } from "#utils/trip-lines-search";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { weekdayDate } from "@servenup/shared/utils/dates";

/** What each of a day's pages is called in its tabs. */
export const PART_LABELS: Record<DayPart, string> = {
  route: "Route",
  stops: "Trip Stops",
  story: "Story",
};

/**
 * One day's pages on Trip Lines: the route (the photo strip and the map), the trip stops, and the
 * story for the portfolio's Trip page, each its own link.
 */
export function TripDayPage() {
  const { day } = useParams({ from: "/trips/$day/$part" });
  return (
    <Page
      wide
      title={weekdayDate(day)}
      description="The day's route on the map, the stops along it, and the story its Trip page tells."
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/trips">
            <ArrowLeftIcon aria-hidden />
            Every day
          </Link>
        </Button>
      }
    >
      <GitHubGate>{() => <DayData day={day} />}</GitHubGate>
    </Page>
  );
}

/** The day once the photos and lines are read. */
function DayData({ day }: { day: string }) {
  const combined = useSessionData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and trip lines…">
      {(data) => <DayFound data={data} day={day} />}
    </QueryResult>
  );
}

/**
 * The day's pages: a day with photos to mark its line for, or else a day planned ahead with no
 * photos yet, whose trip stops can be added before it.
 */
function DayFound({ data, day }: { data: CombinedData; day: string }) {
  const found = lineDays(data).find((d) => d.day === day);
  return (
    <>
      {!found && <PlannedNote />}
      <DayParts data={data} day={found ?? plannedDay(day)} />
    </>
  );
}

/** What a day with no line to mark yet is for: planning its trip stops ahead. */
function PlannedNote() {
  return (
    <p className="text-muted-foreground mb-3 text-sm">
      This day doesn't have two or more photos at two or more exact spots yet, so it's a planned
      day: add its trip stops ahead on Trip Stops, and save. Its photos join it once they're added.
    </p>
  );
}

/**
 * The tabs and the page chosen. The editor and the story stay mounted while hidden, so changes not
 * saved yet survive moving between the pages.
 */
function DayParts({ data, day }: { data: CombinedData; day: TripDay }) {
  const { part } = useParams({ from: "/trips/$day/$part" });
  return (
    <>
      <PartTabs day={day.day} part={part} />
      <div hidden={part === "story"}>
        <DayEditor
          key={day.day}
          day={day}
          line={tripLines(data).get(day.day)}
          part={editorPart(part)}
        />
      </div>
      <div hidden={part !== "story"}>
        <StoryCard
          key={`story-${day.day}`}
          day={day}
          story={tripStories(data).get(day.day)}
          trips={trips(data)}
        />
      </div>
    </>
  );
}

/** The editor's page for the part shown: itself, or the Route behind the Story. */
function editorPart(part: string): EditorPart {
  return part === "stops" ? "stops" : "route";
}

/** The day's pages as tabs, each a link, keeping the group shown alone. */
function PartTabs({ day, part }: { day: string; part: string }) {
  return (
    <nav
      aria-label="This day's pages"
      className="bg-muted text-muted-foreground inline-flex w-fit items-center rounded-lg p-1"
    >
      {DAY_PARTS.map((p) => (
        <Link
          key={p}
          to="/trips/$day/$part"
          params={{ day, part: p }}
          search={(s) => s}
          aria-current={p === part ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1 text-sm font-medium",
            p === part && "bg-background text-foreground shadow-sm",
          )}
        >
          {PART_LABELS[p]}
        </Link>
      ))}
    </nav>
  );
}
