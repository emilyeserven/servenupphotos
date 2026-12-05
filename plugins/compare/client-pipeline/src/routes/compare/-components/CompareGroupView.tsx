import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";
import { type GroupsRead } from "#hooks/use-groups";
import { CompareLightbox } from "#routes/compare/-components/CompareLightbox";
import { ComparePhotoCard } from "#routes/compare/-components/ComparePhotoCard";
import { FinishComparing } from "#routes/compare/-components/FinishComparing";
import { type CompareGroup, winnersOf } from "#utils/groups";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import { ReadProblems } from "@servenup/client-pipeline/src/components/read-problems";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { photoNames } from "@servenup/client-pipeline/src/utils/compare-groups";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { count } from "@servenup/shared/utils/words";

/** Columns for a group of two, or three for a larger one, so photos sit side by side. */
function columns(n: number): string {
  return n <= 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3";
}

/**
 * The compare group named name, its photos side by side to pick the winner from, with Finish
 * comparing; or a note when no photo is in it.
 */
export function CompareGroupView({ name, compare }: { name: string; compare: GroupsRead }) {
  if (compare.pending) return <ReadingNote label="Reading the compare group…" />;
  const group = compare.groups.find((candidate) => candidate.name === name);
  return (
    <>
      <ReadProblems problems={compare.problems} />
      {group ? <GroupPhotos group={group} /> : <EmptyGroup name={name} />}
    </>
  );
}

/** The group's photos side by side; clicking one shows it full size, where the arrow keys move between them. */
function GroupPhotos({ group }: { group: CompareGroup }) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  return (
    <>
      <GroupHeader group={group} />
      <ul className={cn("grid items-start gap-4", columns(group.photos.length))}>
        {group.photos.map((photo) => (
          <li key={photo.file.path} className="h-full">
            <ComparePhotoCard photo={photo} onOpen={() => setOpenPath(photo.file.path)} />
          </li>
        ))}
      </ul>
      <CompareLightbox photos={group.photos} openPath={openPath} onOpenPath={setOpenPath} />
    </>
  );
}

/** Who won, or that none is picked yet. */
function winnerText(group: CompareGroup): string {
  const winners = winnersOf(group);
  if (winners.length === 0)
    return "Pick the photo to post, or several. Clicking a winner again unpicks it.";
  const label = winners.length === 1 ? "Winner" : "Winners";
  return `${label}: ${photoNames(winners)}. Finish comparing once you're sure.`;
}

function GroupHeader({ group }: { group: CompareGroup }) {
  const n = group.photos.length;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{count(n, "photo")} head-to-head</CardTitle>
        <CardDescription>{winnerText(group)}</CardDescription>
        <CardAction className="flex flex-wrap justify-end gap-2">
          <BackButton />
          <FinishComparing group={group} />
        </CardAction>
      </CardHeader>
    </Card>
  );
}

function BackButton() {
  return (
    <Button variant="outline" size="sm" asChild>
      <Link to="/compare">
        <ArrowLeftIcon />
        All groups
      </Link>
    </Button>
  );
}

function EmptyGroup({ name }: { name: string }) {
  return (
    <div className="text-muted-foreground flex flex-col items-start gap-3 rounded-xl border border-dashed p-6 text-sm">
      <p>
        No photo is in “{name}”. It may have been finished, or its photos moved to other groups.
      </p>
      <BackButton />
    </div>
  );
}
