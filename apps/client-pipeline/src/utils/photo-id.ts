import type { SocialPhoto } from "#queries/publish";

/** A photo file's ID, or undefined for one without a numeric ID yet. */
export function photoIdOf(photo: Pick<SocialPhoto, "data">): number | undefined {
  const id = photo.data.id;
  return typeof id === "number" ? id : undefined;
}
