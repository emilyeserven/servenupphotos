import { useMutation, useQuery } from "@tanstack/react-query";
import {
  type BulkPlacePick,
  findPhotosByNameMutation,
  pickBulkPlacePhotosMutation,
} from "#queries/bulk-places";
import { BulkPlaceReview } from "#routes/places/bulk-places/-components/BulkPlaceReview";
import { NoPlaceFoundNote } from "#routes/places/bulk-places/-components/NoPlaceFound";
import {
  bulkPlacePrompt,
  parseBulkPlaceAnswer,
} from "#routes/places/bulk-places/-utils/bulk-place-prompt";
import {
  noPlacePaths,
  reviewBulkPlaces,
  unpickedNames,
} from "#routes/places/bulk-places/-utils/bulk-places";
import {
  CopyPromptButton,
  PickBar,
  usePhotoPick,
} from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import { defaultBulkTagCount } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-count";
import { PickedPhotos } from "@servenup/client-pipeline/src/components/bulk-tagging/picked-photos";
import {
  ContactSheetsButton,
  usePickedContactSheets,
} from "@servenup/client-pipeline/src/components/contact-sheets-button";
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
import type { BulkTagPhoto } from "@servenup/client-pipeline/src/queries/bulk-tags";
import { placesQuery, readEntries } from "@servenup/client-pipeline/src/queries/places";
import { useNoPlaceFoundStore } from "@servenup/client-pipeline/src/stores/no-place-found";
import { type Place } from "@servenup/shared/utils/place-entries";

/**
 * Bulk Places: picks up to the chosen number of related photos without places, copies one prompt
 * asking an LLM where each was taken, with a map link to check it by, and reads its JSON answer back
 * into a review of the place each photo gets and the new places to make.
 */
export function BulkPlacesCard() {
  const noPlaceFound = useNoPlaceFoundStore((state) => state.paths);
  const { pick, bar } = usePhotoPick(pickBulkPlacePhotosMutation, defaultBulkTagCount, {
    noPlaceFound,
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk places</CardTitle>
        <CardDescription>
          Picks up to the chosen number of photos (up to 50) without places that go together: one,
          then the ones that share its city or country, genres or date. Copy one prompt for all of
          them into a chat with an LLM, which finds each photo&apos;s place on Google Maps (or Naver
          Map or Kakao Map in South Korea), paste its JSON answer back, and review the places before
          they&apos;re saved, waiting for Commit. An answer can name any photo, not only the picked
          ones: the others are found and reviewed too. Photos the LLM finds no place for are
          remembered in this browser and not picked again.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <PickBar {...bar} />
        <ErrorNote error={pick.error} />
        {pick.data && <PickedPlaces key={pick.submittedAt} pick={pick.data} />}
      </CardContent>
    </Card>
  );
}

/**
 * The review the pasted answer makes for the picked photos and the ones it names that weren't
 * picked, which `find` looks up among every photo, so an answer for another batch still applies to
 * the photos it names. Throws a sentence a user can read when the answer can't be read.
 */
async function readPlaces(
  answer: string,
  pick: BulkPlacePick,
  places: Place[],
  find: (names: string[]) => Promise<{ photos: BulkTagPhoto[] }>,
) {
  const pasted = parseBulkPlaceAnswer(answer);
  const unpicked = unpickedNames(pick.photos, pasted);
  const others = unpicked.length > 0 ? (await find(unpicked)).photos : [];
  return reviewBulkPlaces(pick.photos, pasted, places, others);
}

/** The picked photos, their prompt, the box to paste the answer into, and its review. */
function PickedPlaces({ pick }: { pick: BulkPlacePick }) {
  const places = useQuery(placesQuery);
  const all = readEntries(places.data?.places);
  const contact = usePickedContactSheets(pick.photos);
  const prompt: PromptToSend = {
    feature: "Bulk places",
    prompt: () => bulkPlacePrompt(pick.photos, all, contact.sheets),
    disabled: !places.data || contact.pending,
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground text-sm">
        {pick.unplaced} of {pick.photoFiles} photos have no places yet.
        <NoPlaceFoundNote count={pick.noPlaceFound} />
      </p>
      <PickedPhotos photos={pick.photos} />
      <ContactSheetsButton state={contact} />
      <CopyPromptButton
        label={`Copy the place prompt for ${pick.photos.length} photos`}
        disabled={prompt.disabled}
        prompt={prompt.prompt}
      />
      <PlacesAnswer pick={pick} places={all} loading={!places.data} send={prompt} />
    </div>
  );
}

interface PlacesAnswerProps {
  pick: BulkPlacePick;
  /** Every place there is now. */
  places: Place[];
  /** True while the places are still loading. */
  loading: boolean;
  /** The place prompt, for a plugin such as Hermes to send and fill the box with its answer. */
  send: PromptToSend;
}

/** The box to paste the answer into, and its review. */
function PlacesAnswer({ pick, places, loading, send }: PlacesAnswerProps) {
  const find = useMutation(findPhotosByNameMutation);
  const remember = useNoPlaceFoundStore((state) => state.add);
  const pasted = usePastedAnswer(async (answer) => {
    const review = await readPlaces(answer, pick, places, find.mutateAsync);
    remember(noPlacePaths(review));
    return review;
  });
  return (
    <>
      <PasteAnswer pasted={pasted} label="Review the places" disabled={loading} send={send} />
      {pasted.answer && <BulkPlaceReview key={pasted.reviews} review={pasted.answer} />}
    </>
  );
}
