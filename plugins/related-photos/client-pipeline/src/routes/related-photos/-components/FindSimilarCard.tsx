import { useMutation } from "@tanstack/react-query";
import { SearchCheckIcon } from "lucide-react";
import { findSimilarPhotosMutation } from "#queries/related-photos";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { WaitingForCommit } from "@servenup/client-pipeline/src/components/waiting-for-commit";

/**
 * Find Related Photos: has the backend compare every photo with every other and save each one's
 * most related photos in its related photos file, waiting for Commit, so the portfolio's More like this drawer
 * only reads them.
 */
export function FindSimilarCard() {
  const find = useMutation(findSimilarPhotosMutation);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Find related photos</CardTitle>
        <CardDescription>
          Compares every photo with every other by the tags, genres and albums they share, where and
          on which day they were taken, and how much of them is the same colors. Each photo keeps
          its 6 closest matches, which the portfolio&apos;s More like this drawer shows after any
          photos picked by hand below. Run it again after adding or tagging photos.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button className="self-start" disabled={find.isPending} onClick={() => find.mutate()}>
          {find.isPending ? <Spinner /> : <SearchCheckIcon aria-hidden />}
          Find related photos
        </Button>
        <ErrorNote error={find.error} />
        {find.data && (
          <p className="text-sm">
            Saved new related photos on {find.data.saved} of {find.data.photoFiles} photos in the
            app. <WaitingForCommit pullRequestUrl={find.data.pullRequestUrl} what="They" />
          </p>
        )}
      </CardContent>
    </Card>
  );
}
