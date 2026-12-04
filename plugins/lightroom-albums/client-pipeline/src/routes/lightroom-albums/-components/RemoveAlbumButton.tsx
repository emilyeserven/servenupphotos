import { Trash2Icon } from "lucide-react";
import { useLightroomAlbumsStore } from "#stores/lightroom-albums";
import type { LightroomAlbum } from "#utils/lightroom-albums";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { askFirst, type ConfirmAsk } from "@servenup/client-pipeline/src/stores/confirm";

/**
 * Hides an icon-only bin until the pointer is over its row (the nearest `group/row`), keeping it shown while it has
 * keyboard focus and on touch screens, which can't hover.
 */
export const SHOW_ON_HOVER =
  "opacity-0 transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100";

/** What the Remove button asks first; an album read from Lightroom comes back with the next import that has it. */
function ask(album: LightroomAlbum): ConfirmAsk {
  return {
    question: `Remove “${album.name}”, with its stage and notes?`,
    note: album.manual
      ? undefined
      : "It comes back the next time you import a list that still has it, so remove it in Lightroom too.",
    action: "Remove",
  };
}

interface RemoveAlbumButtonProps {
  album: LightroomAlbum;
  /** Shows only the bin, for a small card such as the board's. */
  iconOnly?: boolean;
}

/** Removes an album from the list, after asking, whether it was read from Lightroom or added by hand. */
export function RemoveAlbumButton({ album, iconOnly = false }: RemoveAlbumButtonProps) {
  const removeAlbum = useLightroomAlbumsStore((state) => state.removeAlbum);
  const remove = async () => {
    if (await askFirst(ask(album))) removeAlbum(album.path);
  };
  if (iconOnly) {
    return (
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className={SHOW_ON_HOVER}
        aria-label={`Remove ${album.name}`}
        title="Remove"
        onClick={() => void remove()}
      >
        <Trash2Icon />
      </Button>
    );
  }
  return (
    <Button type="button" size="sm" variant="ghost" onClick={() => void remove()}>
      <Trash2Icon />
      Remove
    </Button>
  );
}
