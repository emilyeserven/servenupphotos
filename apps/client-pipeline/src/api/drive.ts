import { requestBlob, requestJson } from "@/api/request";

/** One JPEG found at a Google Drive link. */
export interface DriveFile {
  /** Its Drive ID, which downloads it. */
  id: string;
  /** Its file name in Drive, such as `DSCF4800.jpg`. */
  name: string;
}

/** What a Google Drive link holds, for Bulk Upload's From Google Drive. */
export interface DriveListing {
  /** The JPEGs directly in the shared folder, or the one shared file, in Drive's order. */
  files: DriveFile[];
  /** The names of everything else in the folder, such as other kinds of file and folders inside it. */
  skipped: string[];
}

/**
 * Lists the JPEGs at a Google Drive link shared as "Anyone with the link": a folder's own JPEGs
 * (not those in folders inside it), or the one file. Fails with a message saying how to share it
 * when Drive won't.
 */
export function driveListing(link: string): Promise<DriveListing> {
  return requestJson<DriveListing>(`/api/photos/drive?${new URLSearchParams({ link })}`);
}

/** Downloads one JPEG from Google Drive through the pipeline, as a file to add to the upload queue. */
export async function driveFile({ id, name }: DriveFile): Promise<File> {
  const { blob } = await requestBlob(`/api/photos/drive/${encodeURIComponent(id)}`);
  return new File([blob], name, { type: "image/jpeg" });
}
