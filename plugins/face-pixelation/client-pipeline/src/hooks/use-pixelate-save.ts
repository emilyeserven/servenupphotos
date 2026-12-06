import { useMutation, useQueryClient } from "@tanstack/react-query";
import { savedFacesQuery } from "#queries/faces";
import type { Editable } from "@servenup/client-pipeline/src/components/edit-in-flight/photo-json";
import type { Edit, Save } from "@servenup/client-pipeline/src/components/edit-in-flight/use-edit";
import {
  type PixelateSave,
  regenerateVersionsMutation,
} from "@servenup/client-pipeline/src/queries/versions";
import type { FaceBox } from "@servenup/client-pipeline/src/utils/face-boxes";
import { withPixelatedFaces } from "@servenup/client-pipeline/src/utils/face-json";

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
