import { useMemo, useState } from "react";
import { PhotoChoiceGrid } from "#components/PhotoChoiceGrid";
import { PickedEditor } from "#components/PickedEditor";
import { relatedFileFor } from "#queries/related-photos";
import { savedPhotoId, photosById } from "#utils/picks";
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

/**
 * Pick by hand: choose a photo, then the photos its More like this drawer shows first, ahead of
 * the ones Find Related Photos found.
 */
export function PickSimilarCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pick related photos by hand</CardTitle>
        <CardDescription>
          Choose a photo, then the photos you want its More like this drawer to show first. Picks
          take precedence over the ones found automatically, which fill the rest of the drawer.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <PhotoAndPicks />
      </CardContent>
    </Card>
  );
}

/** Every saved photo to choose from, then the chosen one's picks, once the photos and related photos are read. */
function PhotoAndPicks() {
  const { photos: saved, pending } = useSavedPhotos();
  const combined = useCombinedData();
  const photos = useMemo(() => saved.filter((photo) => savedPhotoId(photo) !== undefined), [saved]);
  const byId = useMemo(() => photosById(photos), [photos]);
  const [chosenPath, setChosenPath] = useState<string>();
  const chosen = photos.find((photo) => photo.path === chosenPath);
  if (pending || combined.isPending) return <ReadingNote label="Reading the saved photos…" />;
  return (
    <>
      <PhotoChoiceGrid
        photos={photos}
        chosen={chosenPath}
        onChoose={(photo) => setChosenPath(photo.path)}
      />
      {chosen && (
        <PickedEditor
          key={chosen.path}
          photo={chosen}
          file={relatedFileFor(combined.data, savedPhotoId(chosen))}
          photos={photos}
          byId={byId}
        />
      )}
    </>
  );
}
