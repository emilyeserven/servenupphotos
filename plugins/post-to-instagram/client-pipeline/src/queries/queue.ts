import { queryOptions } from "@tanstack/react-query";
import { del, post, put, requestJson } from "@servenup/client-pipeline/src/queries/request";

/**
 * The shape a queued photo is cut to: `fit` keeps the photo's own when Instagram takes it and
 * otherwise crops to the nearest one it does; the others are 4:5, 1:1 and 1.91:1.
 */
export type InstagramRatio = "fit" | "4:5" | "1:1" | "1.91:1";

/** How a queued photo is cut to a shape Instagram takes. */
export interface InstagramCrop {
  ratio: InstagramRatio;
  /** Where the crop sits along the side that's cut, from 0 (top or left) to 1 (bottom or right). */
  position: number;
}

/** Where a queued post stands. */
export type InstagramPostStatus = "queued" | "posting" | "posted" | "failed";

/** A post in the Instagram queue, waiting for its time or already up. */
export interface QueuedInstagramPost {
  id: string;
  /** The photo JSON file the post is of. */
  photoPath: string;
  /** The photo's name, as the app shows it. */
  photoName: string;
  /** The day of the photo's Instagram post, YYYY-MM-DD. */
  day: string;
  /** When it posts, as an ISO date and time. */
  at: string;
  caption: string;
  altText: string;
  crop: InstagramCrop;
  /** The JPEG cut for Instagram, in R2, which Instagram downloads when it posts. */
  image: { url: string; key: string; width: number; height: number };
  status: InstagramPostStatus;
  /** Why it failed, when `status` is failed. */
  error?: string;
  /** The post on Instagram, once it's up. */
  published?: { mediaId: string; permalink: string };
  /** When it went up. */
  postedAt?: string;
}

/** A post to queue, as the Planned Posts page sends it. */
export interface QueueInstagramPostBody {
  photoPath: string;
  photoName: string;
  /** The R2 key of the photo's original JPEG (`images.key`). */
  originalKey: string;
  day: string;
  /** When to post, as an ISO date and time. */
  at: string;
  caption: string;
  altText: string;
  crop: InstagramCrop;
}

/**
 * The Instagram queue, soonest first. It's read again every minute while it's shown, since the
 * backend posts on its own.
 */
export const instagramQueueQuery = queryOptions({
  queryKey: ["instagram-queue"],
  queryFn: () =>
    requestJson<{ posts: QueuedInstagramPost[] }>("/api/post-to-instagram/queue").then(
      (r) => r.posts,
    ),
  refetchInterval: 60_000,
});

/** Cuts the photo for Instagram and queues the post, or replaces the queued post with id. */
export function queueInstagramPost(id: string, body: QueueInstagramPostBody) {
  return put<QueuedInstagramPost>(`/api/post-to-instagram/queue/${encodeURIComponent(id)}`, body);
}

/** Takes a post off the Instagram queue. */
export function deleteInstagramPost(id: string) {
  return del<{ deleted: boolean }>(`/api/post-to-instagram/queue/${encodeURIComponent(id)}`);
}

/** Posts a queued post now, whatever its time; it comes back posted, or failed with its error. */
export function publishInstagramPost(id: string) {
  return post<QueuedInstagramPost>(
    `/api/post-to-instagram/queue/${encodeURIComponent(id)}/publish`,
    {},
  );
}
