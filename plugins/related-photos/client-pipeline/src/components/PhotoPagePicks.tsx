import { useMemo } from "react";
import { PickedEditor } from "#components/PickedEditor";
import { relatedFileFor } from "#queries/related-photos";
import { photosById, savedPhotoId } from "#utils/picks";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import { useSavedPhotos } from "@servenup/client-pipeline/src/components/saved-photo-picker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/**
 * The Photo page's More like this card, in its Posts & related section: the photos picked by hand
 * to show first in the portfolio's More like this drawer, with Save picks, which saves them in the
 * photo's related photos file, apart from the page's own Save.
 */
export function PhotoPagePicks({ saved }: PropsOf<"photo-page.sharing">) {
  const photoId = typeof saved.id === "number" ? saved.id : undefined;
  return (
    <Card>
      <CardHeader>
        <CardTitle>More like this</CardTitle>
        <CardDescription>
          The photos the portfolio&apos;s More like this drawer shows first for this one, ahead of
          the ones Find related photos found, each with a note shown to the right of it. Save picks
          saves them on their own, not with the page&apos;s other changes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {photoId === undefined ? (
          <EmptyNote>Save the photo first, so it has an ID to pick related photos for.</EmptyNote>
        ) : (
          <Picks photoId={photoId} />
        )}
      </CardContent>
    </Card>
  );
}

/** The picks for the photo with this ID, once the saved photos and related photos are read. */
function Picks({ photoId }: { photoId: number }) {
  const { photos: all, pending } = useSavedPhotos();
  const combined = useCombinedData();
  const photos = useMemo(() => all.filter((photo) => savedPhotoId(photo) !== undefined), [all]);
  const byId = useMemo(() => photosById(photos), [photos]);
  const photo = byId.get(photoId);
  if (pending || combined.isPending) return <ReadingNote label="Reading the saved photos…" />;
  if (!photo) return <EmptyNote>This photo isn&apos;t among the saved photos yet.</EmptyNote>;
  return (
    <PickedEditor
      photo={photo}
      file={relatedFileFor(combined.data, photoId)}
      photos={photos}
      byId={byId}
    />
  );
}
