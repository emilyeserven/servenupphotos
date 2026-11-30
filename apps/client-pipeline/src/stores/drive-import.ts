import type { QueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { type DriveFile, driveFile, driveListing } from "@/api/drive";
import { type DriveImport, IDLE_DRIVE_IMPORT } from "@/lib/drive-import";
import { useBulkUploadStore } from "@/stores/bulk-upload";

/**
 * Bulk Upload's From Google Drive: the photos at a shared Drive link, downloaded one at a time
 * through the pipeline and each added to the upload queue as soon as it's down. It lives here
 * rather than on the page, so downloads carry on when the Bulk Upload modal closes.
 */
interface DriveImportState extends DriveImport {
  /** Reads the link and downloads its JPEGs into the upload queue, unless an import is running. */
  start: (link: string, queryClient: QueryClient) => Promise<void>;
}

/** Whether an import is reading its link or downloading. */
export function driveImportRunning({ step }: DriveImport): boolean {
  return step === "listing" || step === "downloading";
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const useDriveImportStore = create<DriveImportState>()((set, get) => {
  /** Reads the link, leaving the import failed with why when it can't be read. */
  const list = (link: string) =>
    driveListing(link).catch((error: unknown) => {
      set({ step: "failed", error: messageOf(error) });
      return undefined;
    });

  /** Downloads one photo into the upload queue, or notes why it couldn't be. */
  const download = (file: DriveFile, queryClient: QueryClient) =>
    driveFile(file).then(
      (photo) => {
        useBulkUploadStore.getState().add([photo], queryClient);
        set((state) => ({ added: state.added + 1 }));
      },
      (error: unknown) =>
        set((state) => ({ failures: [...state.failures, { file, error: messageOf(error) }] })),
    );

  return {
    ...IDLE_DRIVE_IMPORT,
    start: async (link, queryClient) => {
      if (driveImportRunning(get())) return;
      set({ ...IDLE_DRIVE_IMPORT, step: "listing" });
      const listing = await list(link);
      if (!listing) return;
      set({ step: "downloading", files: listing.files, skipped: listing.skipped });
      for (const file of listing.files) await download(file, queryClient);
      set({ step: "done" });
    },
  };
});
