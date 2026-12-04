import type { InstagramCrop, InstagramRatio, QueuedInstagramPost } from "@/queries/instagram";
import type { PostedPhotoFile } from "@/utils/social-post-days";
import { type SocialPost, savedSocialPosts, socialPostsToSave } from "@/utils/social-posts";
import { isObject, textOf } from "@shared/utils/values";

/** The tallest shape Instagram's API takes for a feed photo, width over height: 4:5. */
const TALLEST = 4 / 5;

/** The widest shape Instagram's API takes for a feed photo: 1.91:1. */
const WIDEST = 1.91;

/** Each crop shape but `fit`, width over height, as the backend cuts it (`internal/instagram/crop.go`). */
const RATIOS: Record<Exclude<InstagramRatio, "fit">, number> = {
  "4:5": TALLEST,
  "1:1": 1,
  "1.91:1": WIDEST,
};

/** The crop shapes offered, in order, with how the queue form names them. */
export const ratioOptions: { value: InstagramRatio; label: string }[] = [
  { value: "fit", label: "Nearest Instagram takes" },
  { value: "4:5", label: "Portrait 4:5" },
  { value: "1:1", label: "Square 1:1" },
  { value: "1.91:1", label: "Landscape 1.91:1" },
];

/** A crop of the middle of the photo, in the nearest shape Instagram takes. */
export const defaultCrop: InstagramCrop = { ratio: "fit", position: 0.5 };

/** The shape, width over height, that crop gives a width × height photo. */
export function targetRatio(crop: InstagramCrop, width: number, height: number): number {
  if (crop.ratio !== "fit") return RATIOS[crop.ratio];
  return Math.min(Math.max(width / height, TALLEST), WIDEST);
}

/** Which side of the photo crop cuts: its width, its height, or neither when the shape is its own. */
export function cutSide(crop: InstagramCrop, width: number, height: number) {
  const own = width / height;
  const target = targetRatio(crop, width, height);
  if (Math.abs(own - target) < 0.001) return null;
  return own > target ? "width" : "height";
}

/**
 * How to show crop over the whole photo in the browser: a box of the crop's shape with the photo
 * `object-fit: cover` inside it at `objectPosition`, which cuts it just as the backend does.
 */
export function cropPreview(crop: InstagramCrop, width: number, height: number) {
  const side = cutSide(crop, width, height);
  const at = `${Math.round(crop.position * 100)}%`;
  return {
    aspectRatio: targetRatio(crop, width, height),
    objectPosition: side === "width" ? `${at} 50%` : `50% ${at}`,
  };
}

/** The ID a photo's post on a day is queued under, so queuing it again replaces it. */
export function queueId(path: string, day: string): string {
  const stem = (path.split("/").pop() ?? path).replace(/\.json$/, "");
  return `${stem}-${day || "undated"}`;
}

/** The day and local time picked, as an ISO date and time for the backend. */
export function postAt(day: string, time: string): string {
  return new Date(`${day}T${time || "09:00"}`).toISOString();
}

/** A photo whose Instagram post went up through the queue, with its posts given the post's link. */
export interface PostedLink {
  path: string;
  value: SocialPost[];
}

/**
 * The photos whose Instagram post on a queued post's day has no link yet, though the queue has
 * posted it, each with its posts as they'd save with the link put on that post.
 */
export function linksToSave(
  queued: readonly QueuedInstagramPost[],
  files: readonly PostedPhotoFile[],
): PostedLink[] {
  const byPath = new Map(files.map((file) => [file.path, file]));
  return queued.flatMap((item) => {
    const permalink = item.published?.permalink;
    const file = byPath.get(item.photoPath);
    if (item.status !== "posted" || !permalink || !file) return [];
    const posts = savedSocialPosts(file.data);
    const at = posts.findIndex(
      (p) => p.platform === "instagram" && p.date === item.day && p.url.trim() === "",
    );
    if (at < 0) return [];
    const value = socialPostsToSave(
      posts.map((p, i) => (i === at ? { ...p, status: "scheduled", url: permalink } : p)),
    );
    return [{ path: file.path, value }];
  });
}

/** The caption with each hashtag it doesn't already have added on a line of its own at the end. */
export function withHashtags(caption: string, hashtags: readonly string[]): string {
  const has = new Set(caption.match(/#[\p{L}\p{N}_]+/gu)?.map((tag) => tag.slice(1).toLowerCase()));
  const missing = hashtags.filter((tag) => !has.has(tag.toLowerCase()));
  if (missing.length === 0) return caption;
  return `${caption.trimEnd()}\n\n${missing.map((tag) => `#${tag}`).join(" ")}`;
}

/** What a photo needs from its JSON to be queued: its original in R2, a version to preview and its size. */
export interface QueueSource {
  /** The R2 key of its original JPEG. */
  originalKey: string;
  /** Its Medium version, or else its Small one, to preview the crop on. */
  src: string;
  width: number;
  height: number;
  /** Its saved alt text, or "". */
  altText: string;
}

/** The value when it's a number above 0, or else 0. */
function sizeOf(value: unknown): number {
  return typeof value === "number" && value > 0 ? value : 0;
}

/** The photo JSON as a QueueSource, or undefined when it has no original in R2 or no size. */
export function queueSource(data: Record<string, unknown>): QueueSource | undefined {
  const images = isObject(data.images) ? data.images : {};
  const source = {
    originalKey: textOf(images.key),
    src: textOf(images.medium) || textOf(images.small),
    width: sizeOf(data.width),
    height: sizeOf(data.height),
    altText: textOf(data.altText),
  };
  const complete = source.originalKey && source.src && source.width && source.height;
  return complete ? source : undefined;
}

/** Why a planned photo can't be queued yet: no Instagram token, no day, or no original in R2. */
export type QueueBlocker = "token" | "day" | "original";

/** What stops the photo being queued, or undefined when nothing does. */
export function queueBlocker(
  tokenSet: boolean,
  day: string,
  source: QueueSource | undefined,
): QueueBlocker | undefined {
  if (!tokenSet) return "token";
  if (!day) return "day";
  return source ? undefined : "original";
}

/** Whether a queued post can be posted now: it's waiting, or it failed and can be tried again. */
export function canPublish(post: QueuedInstagramPost): boolean {
  return post.status === "queued" || post.status === "failed";
}

/** When the post went up, or else when it's set to. */
export function shownTime(post: QueuedInstagramPost): Date {
  return new Date(post.postedAt ?? post.at);
}
