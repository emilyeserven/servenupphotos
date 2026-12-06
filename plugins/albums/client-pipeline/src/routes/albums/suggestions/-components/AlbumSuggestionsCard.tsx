import { useMutation, useQuery } from "@tanstack/react-query";
import { AlbumSuggestionReview } from "#routes/albums/suggestions/-components/AlbumSuggestionReview";
import { albumPrompt } from "#routes/albums/suggestions/-utils/album-prompt";
import {
  CopyPromptButton,
  PickBar,
  usePhotoPick,
} from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import { defaultBulkTagCount } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-count";
import { PickedPhotos } from "@servenup/client-pipeline/src/components/bulk-tagging/picked-photos";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import {
  PasteAnswer,
  type PromptToSend,
} from "@servenup/client-pipeline/src/components/paste-answer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { usePastedAnswer } from "@servenup/client-pipeline/src/hooks/use-pasted-answer";
import { useTakenNames } from "@servenup/client-pipeline/src/hooks/use-taken-names";
import {
  type AlbumPick,
  pickAlbumPhotosMutation,
  previewAlbumSuggestionsMutation,
} from "@servenup/client-pipeline/src/queries/album-suggestions";
import { organizeQuery } from "@servenup/client-pipeline/src/queries/organize";
import { placesQuery, readEntries } from "@servenup/client-pipeline/src/queries/places";

/**
 * Album Suggestions: picks up to the chosen number of related photos without an album (5 at first,
 * up to 50), copies one prompt asking which albums, existing or new, they belong in, and reads the
 * LLM's JSON answer back into a review of the albums before they're saved.
 */
export function AlbumSuggestionsCard() {
  const { pick, bar } = usePhotoPick(pickAlbumPhotosMutation, defaultBulkTagCount);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Album suggestions</CardTitle>
        <CardDescription>
          Picks up to the chosen number of photos (up to 50) that aren&apos;t in an album and go
          together: one, then the ones that share its tags first, then its places, city or country,
          genres or date. Copy one prompt for all of them into a chat with an LLM, which suggests
          existing albums or new ones, paste its JSON answer back, and review the albums before
          they&apos;re saved, waiting for Commit.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <PickBar {...bar} />
        <ErrorNote error={pick.error} />
        {pick.data && <PickedAlbums key={pick.submittedAt} pick={pick.data} />}
      </CardContent>
    </Card>
  );
}

/** The picked photos, their prompt, the box to paste the answer into, and its review. */
function PickedAlbums({ pick }: { pick: AlbumPick }) {
  const paths = pick.photos.map((photo) => photo.path);
  const preview = useMutation(previewAlbumSuggestionsMutation);
  const pasted = usePastedAnswer((answer) => preview.mutateAsync({ paths, answer }));
  const prompt = useAlbumPrompt(pick);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground text-sm">
        {pick.withoutAlbum} of {pick.photoFiles} photos aren&apos;t in an album yet.
      </p>
      <PickedPhotos photos={pick.photos} />
      <CopyPromptButton
        label={`Copy the album prompt for ${pick.photos.length} photos`}
        disabled={prompt.disabled}
        prompt={prompt.prompt}
      />
      <PasteAnswer pasted={pasted} label="Review the albums" send={prompt} />
      {pasted.answer && (
        <AlbumSuggestionReview key={pasted.reviews} preview={pasted.answer} pick={pick} />
      )}
    </div>
  );
}

/** The album prompt for every picked photo, with the albums to reuse and the names that are taken. */
function useAlbumPrompt(pick: AlbumPick): PromptToSend {
  const organize = useQuery(organizeQuery);
  const places = useQuery(placesQuery);
  const taken = useTakenNames();
  const data = organize.data;
  const prompt = () =>
    data ? albumPrompt(pick.photos, { ...data, taken }, readEntries(places.data?.places)) : "";
  return { feature: "Album suggestions", prompt, disabled: !data };
}
