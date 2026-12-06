import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { cacheSavedEntry, savePlaceMutation } from "@servenup/client-pipeline/src/queries/places";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import {
  type InferredPlace,
  inferredPlaces,
} from "@servenup/client-pipeline/src/utils/inferred-places";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import { type Place } from "@servenup/shared/utils/place-entries";

/**
 * The place names written on two or more photos that aren't saved places yet, each with a button to
 * save it as a place. Nothing shows when there are none.
 */
export function InferredPlaceList({ places }: { places: Place[] }) {
  const inferred = inferredPlaces(shownPhotos(useCombinedData().data), places);
  if (inferred.length === 0) return null;
  return (
    <section className="flex flex-col gap-2 border-t pt-4" aria-labelledby="inferred-places">
      <div>
        <SectionTitle id="inferred-places">Inferred places</SectionTitle>
        <p className="text-muted-foreground text-sm">
          Place names on more than one photo that aren't places yet. They can be chosen on the Photo
          page too, which saves them.
        </p>
      </div>
      <ul className="flex flex-col divide-y">
        {inferred.map((place) => (
          <InferredPlaceItem key={place.id} place={place} />
        ))}
      </ul>
    </section>
  );
}

/** One inferred place, with how many photos have its name and a button to save it. */
function InferredPlaceItem({ place }: { place: InferredPlace }) {
  const queryClient = useQueryClient();
  const save = useMutation({
    ...savePlaceMutation,
    onSuccess: (result) => cacheSavedEntry(queryClient, "places", result),
  });
  return (
    <li className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-1">
        <div className="font-medium">{place.name}</div>
        <div className="text-muted-foreground text-xs">
          <code>{place.id}</code> · on {place.photos} photos
        </div>
        <ErrorNote error={save.error} />
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={save.isPending}
        onClick={() => save.mutate({ id: place.id, name: place.name, description: "" })}
      >
        {save.isPending && <Spinner />}
        Save as a place
      </Button>
    </li>
  );
}
