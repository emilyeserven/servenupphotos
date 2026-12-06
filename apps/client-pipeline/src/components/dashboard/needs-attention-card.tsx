import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, CircleCheckIcon } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import {
  type AttentionRow,
  NeedsAttentionTable,
} from "#components/dashboard/needs-attention-table";
import { PhotoFiles } from "#components/photo-files";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { useAttentionRows } from "#hooks/use-attention-rows";
import { type SocialCalendar, attentionQuery } from "#queries/publish";
import { useChangedPhotoFiles, useCombinedData, useCombinedDataStore } from "#stores/combined-data";
import { useNoPlaceFoundStore } from "#stores/no-place-found";
import {
  TRIP_LINES_URGENCY,
  type PhotoProblem,
  type ProblemCount,
  URGENCY,
  photoProblems,
} from "#utils/needs-attention";
import { type StaleTripLine, staleTripLines } from "#utils/stale-trip-lines";
import { count } from "@servenup/shared/utils/words";

/** What each photo problem says, and the page that fixes it. */
const PROBLEMS: Record<PhotoProblem, { label: string; fix: (first: string) => ReactNode }> = {
  noGps: {
    label: "Photos without GPS",
    fix: (first) => (
      <FixLink>
        <Link to="/exif" search={{ edit: first }}>
          Next photo without GPS
        </Link>
      </FixLink>
    ),
  },
  untagged: {
    label: "Photos without tags",
    fix: () => (
      <FixLink>
        <Link to="/tag-tools/$section" params={{ section: "bulk-tagging" }}>
          Bulk tagging
        </Link>
      </FixLink>
    ),
  },
  noGenres: {
    label: "Photos without a genre",
    fix: () => (
      <FixLink>
        <Link to="/genres/suggestions">Genre Suggestions</Link>
      </FixLink>
    ),
  },
  noAlbums: {
    label: "Photos that aren't in an album",
    fix: () => (
      <FixLink>
        <Link to="/album-suggestions">Album Suggestions</Link>
      </FixLink>
    ),
  },
  noPlaces: {
    label: "Photos without a place",
    fix: () => (
      <FixLink>
        <Link to="/bulk-places">Bulk Places</Link>
      </FixLink>
    ),
  },
  noColors: {
    label: "Photos without color data",
    fix: () => (
      <FixLink>
        <Link to="/update-data/$section" params={{ section: "colors" }}>
          Update Data › Colors
        </Link>
      </FixLink>
    ),
  },
};

/**
 * What needs fixing across the photo files, each problem with how many photos have it and a link to
 * the page that fixes it, and the rows switched-on plugins add (their manifests' `attentionRows`), such
 * as Instagram's fewer than a week of posts scheduled, in a table sorted most urgent first.
 */
export function NeedsAttentionCard() {
  const lastCommit = useCombinedDataStore((state) => state.lastCommit);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>From the photo files, with changes not committed yet.</CardDescription>
      </CardHeader>
      <CardContent>
        <PhotoFiles query={attentionQuery(lastCommit?.commitSha)}>
          {(calendar) => <Problems calendar={calendar} />}
        </PhotoFiles>
      </CardContent>
    </Card>
  );
}

function Problems({ calendar }: { calendar: SocialCalendar }) {
  const changed = useChangedPhotoFiles();
  const noPlaceFound = useNoPlaceFoundStore((state) => state.paths);
  const problems = useMemo(
    () => photoProblems(calendar.photos, changed, new Set(noPlaceFound)),
    [calendar.photos, changed, noPlaceFound],
  );
  const rows = [...useTripLineRows(), ...problems.map(problemRow), ...useAttentionRows(calendar)];
  if (rows.length === 0) return <AllClear />;
  return <NeedsAttentionTable rows={rows} />;
}

function AllClear() {
  return (
    <p className="text-muted-foreground flex items-center gap-2 text-sm">
      <CircleCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
      Nothing needs attention right now.
    </p>
  );
}

/** One photo problem's row: how many photos have it, and where to fix it. */
function problemRow(found: ProblemCount): AttentionRow {
  const { label, fix } = PROBLEMS[found.problem];
  return {
    id: found.problem,
    urgency: URGENCY[found.problem],
    label,
    labelText: label,
    count: found.count,
    countText: count(found.count, "photo"),
    fix: fix(found.first),
  };
}

/** The hand-marked trip lines out of date with their days' photos, as one urgent row; none while reading. */
function useTripLineRows(): AttentionRow[] {
  const combined = useCombinedData();
  const stale = useMemo(
    () => (combined.data ? staleTripLines(combined.data) : []),
    [combined.data],
  );
  return stale.length > 0 ? [tripLinesRow(stale)] : [];
}

/** The trip lines out of date: how many days, what changed, and a link to the list of them. */
function tripLinesRow(stale: StaleTripLine[]): AttentionRow {
  const missing = stale.reduce((sum, s) => sum + s.missing, 0);
  const label = "Trip lines out of date with their photos";
  return {
    id: "trip-lines",
    urgency: TRIP_LINES_URGENCY,
    label: (
      <span
        title={`${count(missing, "photo")} not on their day's line, such as ones added since it was marked.`}
      >
        {label}
      </span>
    ),
    labelText: label,
    count: stale.length,
    countText: count(stale.length, "day"),
    fix: (
      <FixLink>
        <Link to="/trip-lines" search={{ show: "out-of-date" }}>
          Trip Lines
        </Link>
      </FixLink>
    ),
  };
}

/** A link to the page that fixes a problem, with an arrow after it, for the card's rows and plugins'. */
export function FixLink({ children }: { children: ReactNode }) {
  return (
    <span className="[&>a]:text-foreground inline-flex items-center gap-1 [&>a]:underline [&>a]:underline-offset-4 [&>a]:hover:no-underline">
      {children}
      <ArrowRightIcon className="size-3.5" aria-hidden />
    </span>
  );
}
