import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { type ScannedPhotos, locationChanges } from "@servenup/client-pipeline/src/queries/data";
import type { FieldChange } from "@servenup/client-pipeline/src/queries/field-rules";
import { post } from "@servenup/client-pipeline/src/queries/request";
import type { PendingSave } from "@servenup/client-pipeline/src/queries/scan-changes";

/** A photo or place file whose countries or cities are written as the name that wins over them. */
interface LocationNameFile {
  path: string;
  fileUrl?: string;
  kind: "photo" | "place";
  changes: FieldChange[];
}

/** What writing every country and city as the name that wins over it would change. */
interface LocationNamesPreview extends ScannedPhotos {
  /** How many place files were read. */
  placeFiles: number;
  /** How many other names the countries and cities have. */
  otherNames: number;
  files: LocationNameFile[];
}

interface LocationNamesResult extends PendingSave {
  files: number;
  fields: number;
}

/** Reads every photo and place file and lists the countries and cities that are another name of one. */
export const locationNamesPreviewQuery = queryOptions({
  queryKey: ["places", "location-names"],
  queryFn: () => post<LocationNamesPreview>("/api/places/location-names/preview", {}),
  retry: false,
  refetchOnWindowFocus: false,
  staleTime: 0,
});

/** Writes each of those as the name that wins over it, as changes waiting for Commit. */
export const applyLocationNamesMutation = mutationOptions({
  mutationKey: ["places", "location-names", "apply"],
  meta: { saves: true, changes: (result) => locationChanges(result as LocationNamesResult) },
  mutationFn: () => post<LocationNamesResult>("/api/places/location-names", {}),
});
