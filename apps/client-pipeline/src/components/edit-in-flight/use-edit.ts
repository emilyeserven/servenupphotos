import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAllPhotosRebuild } from "@/components/all-photos-rebuild";
import {
  type LensEdit,
  type LensSettings,
  lensEditFields,
} from "@/components/edit-in-flight/lens-edit";
import {
  type Editable,
  type PhotoJson,
  SQUARE_NAMES,
  type SaveRequest,
  type SquareUrls,
  cropChanged,
  changedFields,
  madeUrls,
  markedUrls,
  namesUntitled,
  newFileName,
  nextJson,
  renamedInFlight,
  saveRequest,
  squareUrls,
  withSquares,
} from "@/components/edit-in-flight/photo-json";
import { useDropLocalLowerTier, useLocalFields } from "@/components/lower-tier";
import { savedDetails } from "@/components/photo-details";
import { savedPicks } from "@/components/related-photos/picks";
import { useLeaveUndecided } from "@/components/undecided-photos";
import { allOverrides } from "@/queries/cameras";
import { customLenses } from "@/queries/lenses";
import { savedGroups } from "@/queries/organize";
import {
  type UpdateResult,
  photosInFlightQuery,
  publishedPhotosQuery,
  updateInFlightMutation,
} from "@/queries/photos";
import { regenerateVersionsMutation, thumbnailCropQuery } from "@/queries/versions";
import { useCombinedData } from "@/stores/combined-data";
import { type Crop } from "@/utils/crop";
import { savedLensChoice } from "@/utils/custom-lens";
import { isLowerTier, withLocalLowerTier } from "@/utils/lower-tier";
import { savedReEditDraft } from "@/utils/re-edit";
import { savedSocialPosts } from "@/utils/social-posts";

/** A saved photo's lens edit before anything is changed. */
function startingLensEdit(data: PhotoJson): LensEdit {
  return { ...savedLensChoice(data), apply: false };
}

/** The camera and lens overrides and custom lenses as the next Commit will have them. */
export function useLensSettings(): LensSettings {
  const { data } = useCombinedData();
  return { overrides: allOverrides(data), lenses: customLenses(data) };
}

/** The crop, title, place name, comment, albums, tags, social media posts, re-edit mark, Lower Tier mark, hand-picked related photos, custom lens and camera overrides being edited, against the last ones saved, and the JSON saving them would write. */
export function useEdit({ file, data, image }: Editable, savedCrop: Crop | null) {
  const [crop, setCrop] = useState<Crop | null>(savedCrop);
  // The editor reports the middle first when no crop was saved, which then counts as saved.
  const [baseline, setBaseline] = useState<Crop | null>(savedCrop);
  const [savedData, setSavedData] = useState(data);
  const [details, setDetails] = useState(() => savedDetails(data));
  const [groups, setGroups] = useState(() => savedGroups(data));
  const [socialPosts, setSocialPosts] = useState(() => savedSocialPosts(data));
  const [reEdit, setReEdit] = useState(() => savedReEditDraft(data));
  // A Lower Tier mark set elsewhere and waiting for Commit counts as saved, so the switch starts from it.
  const saved = withLocalLowerTier(savedData, useLocalFields(file.path));
  const [lowerTier, setLowerTier] = useState(() => isLowerTier(saved));
  const [pickedSimilar, setPickedSimilar] = useState(() => savedPicks(data));
  const [lensEdit, setLensEdit] = useState<LensEdit>(() => startingLensEdit(data));
  const settings = useLensSettings();
  const overrides = lensEditFields(savedData, lensEdit, settings);
  const fields = { details, groups, socialPosts, reEdit, lowerTier, pickedSimilar, overrides };
  const remakeSquares = cropChanged(crop, baseline, savedData);
  const changedNames = changedFields(saved, fields);
  const changed = remakeSquares || changedNames.length > 0;
  const request = {
    ...saveRequest(saved, fields, crop, baseline, remakeSquares),
    name: newFileName(file, savedData, details.title),
    named: namesUntitled(savedData, details.title),
  };
  return {
    crop,
    baseline,
    savedData,
    details,
    setDetails,
    groups,
    setGroups,
    socialPosts,
    setSocialPosts,
    /** Whether the photo is marked for re-editing, and why. */
    reEdit,
    setReEdit,
    /** Whether the photo is marked Lower Tier. */
    lowerTier,
    setLowerTier,
    /** The photos picked by hand for its More like this drawer, in order, with their notes. */
    pickedSimilar,
    setPickedSimilar,
    /** The custom lens, manual aperture and camera overrides being applied. */
    lensEdit,
    setLensEdit,
    /** The fields they change, or null when they change none. */
    overrides,
    /** Whether the Square Thumbnail's square has moved from the saved one. */
    cropMoved: remakeSquares,
    /** The edited fields that differ from the saved JSON, for marking where the unsaved changes are. */
    changedFields: changedNames,
    /** What saving would do, when there's anything to save. */
    request: changed ? request : null,
    /** The JSON saving would write, when there's anything to save. */
    next: changed ? nextJson(request, image.url) : null,
    onCropChange: (next: Crop) => {
      setCrop(next);
      setBaseline((current) => current ?? next);
    },
    reset: () => setCrop(baseline),
    onSaved: (newCrop: Crop | null, json: PhotoJson) => {
      if (newCrop) setBaseline(newCrop);
      setSavedData(json);
      setLensEdit(startingLensEdit(json));
    },
  };
}

/** The edit in progress, from `useEdit`. */
export type Edit = ReturnType<typeof useEdit>;

interface SaveResult {
  crop: Crop | null;
  data: PhotoJson;
  /** The square versions' new URLs, marked with the crop, when they were remade. */
  squares: SquareUrls | null;
  update: UpdateResult;
}

/**
 * Remakes the Square Thumbnail and its Thumbnail Preview in R2 from a crop, when there is one, then
 * saves the photo's JSON, with their URLs marked with that crop, over the file in the pull request.
 */
export function useSave(
  { file, image }: Editable,
  onSaved: (crop: Crop | null, data: PhotoJson) => void,
) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const rebuild = useAllPhotosRebuild(true, () => {
    void queryClient.invalidateQueries({ queryKey: photosInFlightQuery.queryKey });
  });
  const regenerate = useMutation(regenerateVersionsMutation);
  const update = useMutation(updateInFlightMutation);
  const leaveUndecided = useLeaveUndecided();
  const dropLocalLowerTier = useDropLocalLowerTier();
  const saved = (result: SaveResult) => {
    onSaved(result.crop, result.data);
    // The saved JSON has the Lower Tier mark now, so one waiting for Commit is dropped.
    dropLocalLowerTier(result.update.path, result.data);
  };
  const mutation = useMutation({
    mutationFn: async ({ crop, data, name }: SaveRequest): Promise<SaveResult> => {
      if (!crop) {
        const updated = await update.mutateAsync({ path: file.path, data, name });
        return { crop, data, squares: null, update: updated };
      }
      const made = await regenerate.mutateAsync({ key: image.key, versions: SQUARE_NAMES, crop });
      const urls = { ...squareUrls(data, image.url), ...madeUrls(made.versions) };
      const next = withSquares(data, urls, crop);
      const updated = await update.mutateAsync({ path: file.path, data: next, name });
      return { crop, data: next, squares: markedUrls(urls, crop), update: updated };
    },
    onSuccess: (result, request) => {
      saved(result);
      if (request.named) leaveUndecided(result.update.path, result.data);
      if (result.update.path !== file.path) {
        // Follow the file to its new name, in the cache until the pull request is read again.
        queryClient.setQueryData(
          photosInFlightQuery.queryKey,
          (data) => data && renamedInFlight(data, file.path, result.update),
        );
        void navigate({
          to: "/exif",
          // Keeps the section the page shows.
          search: (prev) => ({ ...prev, edit: result.update.path }),
          replace: true,
        });
      }
      void queryClient.invalidateQueries({ queryKey: thumbnailCropQuery(image.key).queryKey });
      void queryClient.invalidateQueries({ queryKey: photosInFlightQuery.queryKey });
      if (!result.update.changed) return;
      // A photo already in the portfolio is in the pull request after its first save.
      void queryClient.invalidateQueries({ queryKey: publishedPhotosQuery.queryKey });
      rebuild.afterPush();
    },
  });
  // The thumbnail was remade when only saving the JSON failed.
  const remadeOnly = mutation.isError && update.isError;
  return { mutation, rebuild, remadeOnly };
}

/** Saving the edit, from `useSave`. */
export type Save = ReturnType<typeof useSave>;
