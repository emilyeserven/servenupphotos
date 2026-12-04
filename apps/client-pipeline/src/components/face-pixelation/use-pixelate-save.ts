import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Editable } from "@/components/edit-in-flight/photo-json";
import type { Edit, Save } from "@/components/edit-in-flight/use-edit";
import { savedFacesQuery } from "@/queries/faces";
import { regenerateVersionsMutation } from "@/queries/versions";
import type { FaceBox } from "@/utils/face-boxes";
import { withPixelatedFaces } from "@/utils/face-json";

/**
 * Remakes every version of the photo in R2 with faces pixelated (none stops pixelating), then saves
 * its JSON with the faces, to edit them again later, and every version's URL marked anew, through
 * the Photo page's own save, so browsers and Cloudflare fetch the remade versions. Other unsaved
 * edits on the page stay unsaved.
 */
export function usePixelateSave({ image }: Editable, edit: Edit, save: Save): PixelateSave {
  const queryClient = useQueryClient();
  const regenerate = useMutation(regenerateVersionsMutation);
  const mutation = useMutation({
    mutationFn: async (faces: FaceBox[]) => {
      await regenerate.mutateAsync({ key: image.key, faces });
      const data = withPixelatedFaces(edit.savedData, faces, Date.now().toString(36));
      await save.mutation.mutateAsync({ crop: null, data });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: savedFacesQuery(image.key).queryKey }),
  });
  /** The versions were remade with the faces, but saving the JSON failed. */
  const remadeOnly = mutation.isError && regenerate.isSuccess;
  return { mutation, remadeOnly };
}

/** Pixelating the versions with the faces being edited, and saving the JSON that points at them. */
export interface PixelateSave {
  mutation: UseMutationResult<void, Error, FaceBox[]>;
  /** The versions were remade with the faces, but saving the JSON failed. */
  remadeOnly: boolean;
}
