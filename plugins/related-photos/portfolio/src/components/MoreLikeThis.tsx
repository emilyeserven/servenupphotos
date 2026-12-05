import { GalleryVerticalEndIcon } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { relatedTo } from "#utils/related-photos";
import { PhotoThumbnail } from "@servenup/portfolio/src/components/photo-thumbnail";
import { showablePhoto } from "@servenup/portfolio/src/utils/shown-photo";
import type { PropsOf } from "@servenup/portfolio/src/utils/slot-props";
import { isForSomethingElse } from "@servenup/portfolio/src/utils/use-arrow-keys";
import { Button } from "@servenup/shared/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@servenup/shared/components/ui/tooltip";
import { type Photo, type PhotoImage } from "@servenup/shared/utils/photos";
import { storedValue } from "@servenup/shared/utils/stored-value";
import { cn } from "@servenup/shared/utils/utils";

/** A photo with resized versions in R2, which is all the lightbox can show. */
type ImagePhoto = Photo & { image: PhotoImage };

/** Whether the More like this drawer is open, remembered in this browser between photos and visits. */
const drawerOpen = storedValue("servenup-more-like-this", (stored) => stored === true);

/** Opens the More like this drawer, or closes it, as the Related button and the M key do. */
function toggleMoreLikeThis() {
  drawerOpen.set(!drawerOpen.get());
}

/**
 * Opens or closes the drawer on the M key while the Related button is shown (so not while the
 * viewer's details are hidden), unless Ctrl, Alt or Cmd is held or a field is being typed in.
 */
function useDrawerKey() {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key !== "m" && event.key !== "M") || isForSomethingElse(event)) return;
      event.preventDefault();
      toggleMoreLikeThis();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

/**
 * The More like this drawer down the left of the photo viewer, which the Related button (or the
 * M key) slides in over the photo's left side: a list of the photos related to this one, each with its title and, for the ones picked by hand on the pipeline's Related Photos page,
 * its note. The picked ones
 * come first, then the ones the pipeline found. It's left out for a photo without any. Clicking one
 * shows it in the viewer, and the drawer stays open for it.
 */
export function MoreLikeThis({ photo, onShow }: PropsOf<"photo-viewer.drawer">) {
  const open = drawerOpen.use();
  const related = drawerPhotos(photo, onShow);
  if (!onShow || related.length === 0) return null;
  return (
    // Over the photo's left side, so the photo keeps its size and padding whether it's open or not.
    <div className="absolute inset-y-0 left-0 z-10 flex">
      <DrawerSlide open={open}>
        {open && <RelatedList related={related} onShow={onShow} />}
      </DrawerSlide>
    </div>
  );
}

/** Slides its children in from the left while open, to their own width, and out while closed. */
function DrawerSlide({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    // Columns from 0fr to 1fr, so the drawer slides in to its own width.
    <div
      className={cn(
        "grid h-full transition-[grid-template-columns] duration-300",
        open ? "grid-cols-[1fr]" : "grid-cols-[0fr]",
      )}
    >
      <div id="more-like-this" inert={!open} className="min-w-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

/**
 * The Related button among the photo viewer's buttons, which opens the More like this drawer or
 * closes it, with a "Related" tooltip. It's left out for a photo without related photos, and on a
 * page that can't show another photo.
 */
export function RelatedButton({ photo, onShow }: PropsOf<"photo-viewer.buttons">) {
  if (drawerPhotos(photo, onShow).length === 0) return null;
  return <ToggleButton />;
}

/** The Related button itself, highlighted while the drawer is open, which the M key presses too. */
function ToggleButton() {
  const open = drawerOpen.use();
  useDrawerKey();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Related"
          aria-pressed={open}
          aria-controls="more-like-this"
          onClick={toggleMoreLikeThis}
          className={cn("text-white hover:bg-white/10 hover:text-white", open && "bg-white/15")}
        >
          <GalleryVerticalEndIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Related (M)</TooltipContent>
    </Tooltip>
  );
}

/** The drawer's list of related photos, one per line, scrolling down. */
function RelatedList({
  related,
  onShow,
}: {
  related: ShownRelated[];
  onShow: (photo: ImagePhoto) => void;
}) {
  return (
    <div className="flex h-full w-[min(18rem,80vw)] flex-col border-r border-white/10 bg-neutral-900/95">
      <p className="px-4 pt-3 pb-2 text-xs font-medium tracking-wide text-white/60 uppercase">
        More like this
      </p>
      <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto px-2 pb-3">
        {related.map((item) => (
          <li key={item.photo.id}>
            <RelatedItem item={item} onShow={onShow} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One related photo: its square thumbnail, with its title and note to the right, showing it when clicked. */
function RelatedItem({
  item,
  onShow,
}: {
  item: ShownRelated;
  onShow: (photo: ImagePhoto) => void;
}) {
  const { photo, note } = item;
  return (
    <button
      type="button"
      aria-label={`Show ${photo.title}`}
      onClick={() => onShow(photo)}
      className="flex w-full items-start gap-3 rounded-md p-2 text-left outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60"
    >
      <span className="block size-16 shrink-0 overflow-hidden rounded-md bg-white/10">
        <PhotoThumbnail image={photo.image} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="line-clamp-2 text-sm font-medium">{photo.title}</span>
        {note && <span className="line-clamp-3 text-xs text-white/60">{note}</span>}
      </span>
    </button>
  );
}

/** How many photos the drawer shows at most. */
const RELATED_COUNT = 6;

/** A related photo the viewer can show, with its note. */
interface ShownRelated {
  photo: ImagePhoto;
  note: string | null;
}

/** The photos the drawer shows for photo, in order, leaving out any the viewer can't show. */
function shownRelated(photo: Photo): ShownRelated[] {
  return relatedTo(photo.id)
    .flatMap(({ id, note }) => {
      const shown = showablePhoto(id);
      return shown ? [{ photo: shown, note }] : [];
    })
    .slice(0, RELATED_COUNT);
}

/** The photos the drawer shows, or none when the page can't show another photo. */
function drawerPhotos(photo: Photo, onShow: unknown): ShownRelated[] {
  return onShow ? shownRelated(photo) : [];
}
