import { Link } from "@tanstack/react-router";
import { SquareSplitHorizontal } from "lucide-react";
import { originalOf } from "#utils/compared-photos";
import type { SlotProps } from "@servenup/portfolio/src/utils/slot-props";
import { Button } from "@servenup/shared/components/ui/button";

/**
 * The photo viewer's Raw vs Edited button, for a photo whose unedited original is shown on the
 * portfolio: opens the photo on the Raw vs Edited page, next to its original. Nothing for other photos.
 */
export function RawVsEditedLink({ photo }: SlotProps["photo-viewer.buttons"]) {
  if (!originalOf(photo.id)) return null;
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="text-white hover:bg-white/10 hover:text-white"
    >
      <Link
        to="/raw-vs-edited"
        search={{ photo: photo.id }}
        aria-label="Compare with the unedited original"
        title="Compare with the unedited original"
      >
        <SquareSplitHorizontal />
      </Link>
    </Button>
  );
}
