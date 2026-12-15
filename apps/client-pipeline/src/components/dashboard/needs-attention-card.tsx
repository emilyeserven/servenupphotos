import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, CircleCheckIcon } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import {
  type AttentionRow,
  NeedsAttentionTable,
} from "#components/dashboard/needs-attention-table";
import { PhotoFiles } from "#components/photo-files";
import { PluginLink, type PluginLinkProps } from "#components/plugin-link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { useAttentionRows } from "#hooks/use-attention-rows";
import { useLlmEnabled } from "#hooks/use-llm-enabled";
import { usePluginPageOn } from "#hooks/use-plugin-page-on";
import { type SocialCalendar, attentionQuery } from "#queries/publish";
import { useChangedPhotoFiles, useCombinedDataStore } from "#stores/combined-data";
import { useNoPlaceFoundStore } from "#stores/no-place-found";
import {
  type PhotoProblem,
  type ProblemCount,
  URGENCY,
  photoProblems,
} from "#utils/needs-attention";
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
      <PluginFixLink llm to="/tags/tools/$section" params={{ section: "bulk-tagging" }}>
        Bulk tagging
      </PluginFixLink>
    ),
  },
  noGenres: {
    label: "Photos without a genre",
    fix: () => (
      <PluginFixLink llm to="/genres/suggestions">
        Genre Suggestions
      </PluginFixLink>
    ),
  },
  noAlbums: {
    label: "Photos that aren't in an album",
    fix: () => (
      <PluginFixLink llm to="/albums/suggestions">
        Album Suggestions
      </PluginFixLink>
    ),
  },
  noPlaces: {
    label: "Photos without a place",
    fix: () => (
      <PluginFixLink llm to="/places/bulk-places">
        Bulk Places
      </PluginFixLink>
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
  const rows = [...problems.map(problemRow), ...useAttentionRows(calendar)];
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

/** A link to the page that fixes a problem, with an arrow after it, for the card's rows and plugins'. */
export function FixLink({ children }: { children: ReactNode }) {
  return (
    <span className="[&>a]:text-foreground inline-flex items-center gap-1 [&>a]:underline [&>a]:underline-offset-4 [&>a]:hover:no-underline">
      {children}
      <ArrowRightIcon className="size-3.5" aria-hidden />
    </span>
  );
}

/**
 * A fix on a plugin's page, such as Bulk Places, left out while the plugin is off or deleted, and,
 * for a page that's an LLM feature (`llm`), while the LLM features are off.
 */
function PluginFixLink({ llm, ...props }: PluginLinkProps & { llm?: boolean }) {
  const pageOn = usePluginPageOn(props.to);
  const llmOn = useLlmEnabled();
  if (!pageOn || (llm && !llmOn)) return null;
  return (
    <FixLink>
      <PluginLink {...props} />
    </FixLink>
  );
}
