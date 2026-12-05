import { useMutation, useQueryClient } from "@tanstack/react-query";
import { savePhotoBookMutation } from "#queries/photo-books";
import type { ImportSaves } from "#routes/books/import/-utils/book-import-save";
import { invalidatePhotoReads } from "@servenup/client-pipeline/src/components/update-data-shared";
import { applyAlbumSuggestionsMutation } from "@servenup/client-pipeline/src/queries/album-suggestions";
import {
  organizeQuery,
  setAlbumPhotoOrderMutation,
} from "@servenup/client-pipeline/src/queries/organize";

/**
 * Saves an import, one step after another, each a change waiting for Commit: the album's photos
 * (making the album when it's new), the new album's photo order, then the photo book.
 * Each step is its own mutation, so the combined lists show every change as it's saved.
 */
export function useImportBook() {
  const queryClient = useQueryClient();
  const albums = useMutation(applyAlbumSuggestionsMutation);
  const order = useMutation(setAlbumPhotoOrderMutation);
  const book = useMutation(savePhotoBookMutation);
  return useMutation({
    mutationKey: ["photobooks", "import"],
    mutationFn: async (saves: ImportSaves) => {
      if (saves.albumSave) await albums.mutateAsync(saves.albumSave);
      if (saves.photoOrder.length > 0) {
        await order.mutateAsync({ id: saves.album.id, photoIds: saves.photoOrder });
      }
      return book.mutateAsync(saves.book);
    },
    onSettled: () => {
      invalidatePhotoReads(queryClient);
      void queryClient.invalidateQueries({ queryKey: organizeQuery.queryKey });
    },
  });
}
