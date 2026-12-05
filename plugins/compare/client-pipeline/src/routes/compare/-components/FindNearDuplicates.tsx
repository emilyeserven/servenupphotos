import { useMutation } from "@tanstack/react-query";
import { CopyIcon } from "lucide-react";
import { type NearDuplicatesResult, findNearDuplicatesMutation } from "#queries/compare";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { count } from "@servenup/shared/utils/words";

/**
 * **Find near duplicates**: gives every saved photo a perceptual hash, then has the backend put the
 * ones that look nearly the same, such as frames of a burst, in compare groups, and says what it did.
 */
export function FindNearDuplicates() {
  const find = useMutation(findNearDuplicatesMutation);
  return (
    <div className="flex flex-col gap-2 rounded-xl border p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground max-w-prose">
          Look through every saved photo for ones that look nearly the same, such as frames of a
          burst or a re-export, and put each set in a compare group. Photos already in a group stay
          in it.
        </p>
        <Button variant="outline" disabled={find.isPending} onClick={() => find.mutate()}>
          {find.isPending ? <Spinner /> : <CopyIcon aria-hidden />}
          Find near duplicates
        </Button>
      </div>
      <ErrorNote error={find.error} />
      {find.data && <FoundLine result={find.data} />}
    </div>
  );
}

/** What a run found, and how many photos it couldn't check. */
function FoundLine({ result }: { result: NearDuplicatesResult }) {
  const { hashes, grouped } = result;
  const photos = grouped.groups.reduce((sum, group) => sum + group.photos.length, 0);
  const groups = grouped.groups.length;
  return (
    <p>
      {groups === 0
        ? `No new near duplicates among ${grouped.photos} photos.`
        : `Put ${photos} photos in ${count(groups, "compare group")}, waiting for Commit.`}
      {hashes.hashFailed > 0 &&
        ` ${hashes.hashFailed} couldn't be checked because their Small version couldn't be read.`}
    </p>
  );
}
