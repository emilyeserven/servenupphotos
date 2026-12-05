import { isSetAside } from "@servenup/client-pipeline/src/utils/drafts";
import type { PlannedPhoto } from "@servenup/client-pipeline/src/utils/instagram-planned";
import type { PostedPhotoFile } from "@servenup/client-pipeline/src/utils/social-post-days";
import {
  type SocialPostDraft,
  newSocialPost,
  savedSocialPosts,
} from "@servenup/client-pipeline/src/utils/social-posts";

/** Each photo on the Instagram calendar's day, by photo ID. */
type CalendarDays = ReadonlyMap<number, string>;

/** The photo's day on the Instagram calendar, or "". */
function calendarDay(file: PostedPhotoFile, days: CalendarDays): string {
  const id = file.data.id;
  return (typeof id === "number" && days.get(id)) || "";
}

/** The photo's first planned Instagram post, with its place in the list. */
function plannedPost(posts: SocialPostDraft[]): PlannedPhoto["post"] {
  const index = posts.findIndex((p) => p.platform === "instagram" && p.status === "planned");
  const draft = posts[index];
  return draft && { index, draft };
}

/** Whether the photo has an Instagram post that's already scheduled. */
function hasScheduled(posts: SocialPostDraft[]): boolean {
  return posts.some((p) => p.platform === "instagram" && p.status === "scheduled");
}

/** The day a planned post goes up: its own, or else the photo's calendar day. */
function postDay(post: SocialPostDraft, file: PostedPhotoFile, days: CalendarDays): string {
  return post.date || calendarDay(file, days);
}

/**
 * The photo as a planned photo: when it has a planned Instagram post, or is on the Instagram
 * calendar without one that's scheduled. Undefined otherwise.
 */
function plannedOf(file: PostedPhotoFile, days: CalendarDays): PlannedPhoto | undefined {
  const posts = savedSocialPosts(file.data);
  const post = plannedPost(posts);
  if (post) return { file, day: postDay(post.draft, file, days), post };
  const day = calendarDay(file, days);
  if (!day || hasScheduled(posts)) return undefined;
  return { file, day, post: undefined };
}

/** Days in order, with no day last. */
function byDay(a: PlannedPhoto, b: PlannedPhoto): number {
  return (a.day || "~").localeCompare(b.day || "~") || a.file.name.localeCompare(b.file.name);
}

/**
 * The photos still to put on Instagram, in the order they go up: by their planned day, those
 * without one last, each photo's day on the calendar from days (by photo ID). Photos set aside as
 * Undecided are left out, as on the calendar.
 */
export function plannedPhotos(files: PostedPhotoFile[], days: CalendarDays): PlannedPhoto[] {
  return files
    .filter((file) => !isSetAside(file.data))
    .flatMap((file) => plannedOf(file, days) ?? [])
    .toSorted(byDay);
}

/**
 * The photo's posts with its planned Instagram post marked scheduled, keeping its own caption or
 * else taking caption; a photo only on the calendar gets a new scheduled Instagram post on its day.
 */
export function withScheduled(planned: PlannedPhoto, caption: string): SocialPostDraft[] {
  const posts = savedSocialPosts(planned.file.data);
  const { post, day } = planned;
  if (!post) return [...posts, { ...newSocialPost(), status: "scheduled", date: day, caption }];
  return posts.map((p, i) => (i === post.index ? scheduledDraft(p, day, caption) : p));
}

function scheduledDraft(post: SocialPostDraft, day: string, caption: string): SocialPostDraft {
  return { ...post, status: "scheduled", date: day, caption: post.caption.trim() || caption };
}

/** The caption with each hashtag it doesn't already have added on a line of its own at the end. */
export function withHashtags(caption: string, hashtags: readonly string[]): string {
  const has = new Set(caption.match(/#[\p{L}\p{N}_]+/gu)?.map((tag) => tag.slice(1).toLowerCase()));
  const missing = hashtags.filter((tag) => !has.has(tag.toLowerCase()));
  if (missing.length === 0) return caption;
  return `${caption.trimEnd()}\n\n${missing.map((tag) => `#${tag}`).join(" ")}`;
}
