import { LikeCount } from "#components/like-count";
import { likeCountOf } from "#utils/merged-likers";
import type { Liker } from "@servenup/shared/utils/liked-by";

interface LikesMarkProps {
  /** The photo's JSON. */
  data?: Record<string, unknown>;
  /** Who liked each photo, by photo ID (`usePhotoLikers`). */
  likers: ReadonlyMap<number, Liker[]>;
}

/**
 * How many people liked the photo, from the plugins that keep likes (User Likes); nothing when
 * nobody did or no such plugin is on.
 */
export function LikesMark({ data, likers }: LikesMarkProps) {
  const count = likeCountOf(data?.id, likers);
  if (count === 0) return null;
  return <LikeCount count={count} />;
}
