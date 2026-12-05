import { Link } from "@tanstack/react-router";
import { TrophyIcon } from "lucide-react";
import { type GroupsRead, useGroups } from "#hooks/use-groups";
import { type CompareGroup, winnersOf } from "#utils/groups";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/** The compare groups still open, each linked to its head-to-head view, on the Dashboard. */
export function CompareCard() {
  const compare = useGroups();
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Link to="/compare" className="hover:underline">
            Open Compare sets
          </Link>
        </CardTitle>
        <CardDescription>Groups waiting for you to pick a winner and finish.</CardDescription>
      </CardHeader>
      <CardContent>
        <GroupList compare={compare} />
      </CardContent>
    </Card>
  );
}

function GroupList({ compare }: { compare: GroupsRead }) {
  if (compare.pending) return <ReadingNote label="Reading the compare groups…" />;
  if (compare.groups.length === 0) {
    return <EmptyNote>No compare groups are open.</EmptyNote>;
  }
  return (
    <ul className="flex flex-col gap-1.5">
      {compare.groups.map((group) => (
        <li key={group.name}>
          <GroupRow group={group} />
        </li>
      ))}
    </ul>
  );
}

/** A group's name, photo count and how many winners are picked. */
function GroupRow({ group }: { group: CompareGroup }) {
  const winners = winnersOf(group).length;
  const n = group.photos.length;
  return (
    <Link
      to="/compare"
      search={{ group: group.name }}
      className="hover:bg-muted/40 flex items-center justify-between gap-2 rounded-md border p-2 text-sm"
    >
      <span className="truncate font-medium">{group.name}</span>
      <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs">
        {count(n, "photo")}
        {winners > 0 && (
          <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
            <TrophyIcon className="size-3.5" aria-hidden />
            {winners}
          </span>
        )}
      </span>
    </Link>
  );
}
