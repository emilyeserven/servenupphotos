import { HeartIcon } from "lucide-react";
import { like, unlike, useIsLiked } from "#utils/likes";
import type { SlotProps } from "@servenup/portfolio/src/utils/slot-props";
import { Button } from "@servenup/shared/components/ui/button";
import { cn } from "@servenup/shared/utils/utils";

/**
 * The heart button in the photo viewer: filled red when this browser liked the photo. Pressing it
 * likes the photo or takes the like back. Likes are listed on My Likes.
 */
export function LikeButton({ photo }: SlotProps["photo-viewer.end-buttons"]) {
  const liked = useIsLiked(photo.id);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Like"
      aria-pressed={liked}
      title={liked ? "Liked; press to unlike (X)" : "Like (Z, or double tap the photo)"}
      onClick={() => (liked ? unlike : like)(photo.id)}
      className="text-white hover:bg-white/10 hover:text-white"
    >
      <HeartIcon className={cn(liked && "fill-red-500 text-red-500")} />
    </Button>
  );
}
