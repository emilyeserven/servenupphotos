import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

/** The addresses a Google Drive link can be on, as the backend allows them. */
const DRIVE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "drive.usercontent.google.com",
]);

/**
 * Why a book's Google Drive link can't be saved, as the backend would say, or "" when it can: an
 * empty link (none) or an https link on Google Drive.
 */
export function driveLinkProblem(link: string): string {
  const trimmed = link.trim();
  if (!trimmed) return "";
  if (isDriveUrl(trimmed)) return "";
  return "Paste a Google Drive link, such as https://drive.google.com/file/d/…, copied from Drive's Share dialog.";
}

/** The book with its Google Drive link set to link, trimmed; an empty link takes it off. */
export function withDriveLink(book: PhotoBook, link: string): PhotoBook {
  const { driveLink: _driveLink, ...rest } = book;
  const trimmed = link.trim();
  return trimmed ? { ...rest, driveLink: trimmed } : rest;
}

/** Whether link is an https address on Google Drive. */
function isDriveUrl(link: string): boolean {
  try {
    const url = new URL(link);
    return url.protocol === "https:" && DRIVE_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}
