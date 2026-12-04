import { GripVerticalIcon, ImageOffIcon, XIcon } from "lucide-react";
import { type BioPhoto, bioPhotoKey, bioPhotoName, bioTileImage } from "#routes/bio/-utils/bio";
import { MoveArrows } from "@servenup/client-pipeline/src/components/move-arrows";
import { TileDropList } from "@servenup/client-pipeline/src/components/tile-drop-list";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { offlineImageUrl } from "@servenup/client-pipeline/src/utils/offline-thumbnails";
import { photoName } from "@servenup/client-pipeline/src/utils/social-schedule";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

/** A photo dragged from the drawer onto the bio's photos, as its file's path. */
export const BIO_PHOTO_DRAG_TYPE = "application/x-bio-photo";

/** What the bio's photos can do to the bio. */
export interface BioPhotoActions {
  onMove: (from: number, to: number) => void;
  onRemove: (place: number) => void;
  onAlt: (place: number, alt: string) => void;
  /** Adds the portfolio photo at path at the end. */
  onAdd: (path: string) => void;
}

interface BioPhotosProps {
  photos: BioPhoto[];
  /** The portfolio's photo files, by path. */
  byPath: Map<string, SocialPhoto>;
  actions: BioPhotoActions;
}

/**
 * The bio's photos in the order the bio shows them, to drag into order or move with each one's
 * arrows. A photo dragged here from the drawer is added at the end.
 */
export function BioPhotos({ photos, byPath, actions }: BioPhotosProps) {
  return (
    <TileDropList
      items={photos}
      keyOf={bioPhotoKey}
      onMove={actions.onMove}
      dragType={BIO_PHOTO_DRAG_TYPE}
      onAdd={actions.onAdd}
      empty="No photos yet. Upload a self-portrait, or drag a photo here from the drawer."
      tile={(photo, place) => (
        <BioTile
          photo={photo}
          site={photo.photo === undefined ? undefined : byPath.get(photo.photo)}
          place={place}
          last={place === photos.length - 1}
          actions={actions}
        />
      )}
    />
  );
}

interface BioTileProps {
  photo: BioPhoto;
  /** The portfolio photo's file, when it's one the page can find. */
  site: SocialPhoto | undefined;
  place: number;
  last: boolean;
  actions: BioPhotoActions;
}

/** One bio photo: its picture and place, what kind it is, arrows, remove, and a self-portrait's alt text. */
function BioTile({ photo, site, place, last, actions }: BioTileProps) {
  const name = bioPhotoName(photo, site && photoName(site));
  return (
    <>
      <div className="bg-muted relative aspect-square w-full overflow-hidden rounded-md">
        <TileImage photo={photo} site={site} name={name} />
        <span className="bg-background/85 absolute top-1 left-1 rounded px-1.5 text-xs font-medium tabular-nums">
          {place + 1}
        </span>
        <KindBadge portrait={photo.portrait !== undefined} />
        <Button
          size="icon-xs"
          variant="secondary"
          className="absolute top-1 right-1"
          aria-label={`Take ${name} off the bio`}
          onClick={() => actions.onRemove(place)}
        >
          <XIcon aria-hidden />
        </Button>
      </div>
      <div className="flex items-center gap-1">
        <GripVerticalIcon className="text-muted-foreground size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-xs" title={name}>
          {name}
        </span>
        <MoveArrows name={name} place={place} last={last} onMove={actions.onMove} />
      </div>
      {photo.portrait && (
        <Input
          aria-label={`Alt text of self-portrait ${place + 1}`}
          placeholder="Alt text"
          value={photo.portrait.alt}
          className="h-7 text-xs"
          onChange={(event) => actions.onAlt(place, event.target.value)}
        />
      )}
    </>
  );
}

/** The self-portrait's small version, or the portfolio photo's Square Thumbnail, or a placeholder. */
function TileImage(props: { photo: BioPhoto; site: SocialPhoto | undefined; name: string }) {
  const { photo, site, name } = props;
  const image = bioTileImage(photo, site?.image);
  if (!image) {
    return (
      <div className="text-muted-foreground flex size-full flex-col items-center justify-center gap-1 text-xs">
        <ImageOffIcon className="size-5" aria-hidden />
        {site ? "No image" : "Photo not found"}
      </div>
    );
  }
  return (
    <img
      src={offlineImageUrl(image)}
      alt={name}
      loading="lazy"
      draggable={false}
      className="size-full object-cover"
    />
  );
}

/** Marks a self-portrait as only on the bio, and a portfolio photo as one. */
function KindBadge({ portrait }: { portrait: boolean }) {
  return (
    <span
      className={cn(
        "absolute bottom-1 left-1 rounded px-1.5 text-[10px] font-medium",
        portrait ? "bg-violet-600 text-white" : "bg-background/85",
      )}
    >
      {portrait ? "Bio only" : "Portfolio photo"}
    </span>
  );
}
