import type { PostedPhotoFile } from "#utils/social-post-days";
import type { SocialPostDraft } from "#utils/social-posts";

/**
 * A photo still to put on Instagram, as the Instagram plugin's Planned Posts page walks through
 * them and hands it to the `instagram-planned.photo` slot.
 */
export interface PlannedPhoto {
  file: PostedPhotoFile;
  /** The day it's planned for, as YYYY-MM-DD, or "" when it has none. */
  day: string;
  /**
   * Its planned Instagram post, with its place in the photo's `socialPosts`; undefined when the
   * photo is only on the Instagram calendar.
   */
  post: { index: number; draft: SocialPostDraft } | undefined;
}
