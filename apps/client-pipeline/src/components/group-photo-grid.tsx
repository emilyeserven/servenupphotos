import { Link } from "@tanstack/react-router";
import { ImageOffIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ImageLightbox } from "#components/image-lightbox";
import { QueryResult } from "#components/query-result";
import type { GroupKind } from "#queries/organize";
import { useCombinedData } from "#stores/combined-data";
import { albumPhotoOrder } from "#utils/album-photo-order";
import {
  type CombinedPhoto,
  currentPhotos,
  photoImage,
  photoIn,
  photoText,
} from "#utils/group-photos";
import { squareImages, tileImageUrl } from "#utils/offline-thumbnails";
import { FILE, TITLE } from "#utils/photo-fields";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { useAlbumPickers } from "@servenup/shared/utils/album-pickers";

/** ALLPHOTOS.json from the combined data store, and its photos listing any of ids under kind. */
export function useGroupPhotos(kind: GroupKind, ids: ReadonlySet<string>) {
  const combined = useCombinedData();
  const pickers = useAlbumPickers();
  const current = combined.data ? currentPhotos(combined.data, pickers) : undefined;
  const photos = current ? current.photos.filter((photo) => photoIn(photo, kind, ids)) : undefined;
  return { combined, current, photos };
}

/** ALLPHOTOS.json as the combined data store has it, and its photos in an album or tag. */
export type GroupPhotos = ReturnType<typeof useGroupPhotos>;

/**
 * The photos as Square Thumbnails, in the album's order (its photo order, when it has one, then
 * the default order), each opening full size, or why there are none:
 * ALLPHOTOS.json still being read or unreadable, or no photo listing it. `action` puts a button on
 * a photo's tile, such as the one that takes it out of the album.
 */
export function GroupPhotoGrid({
  combined,
  photos,
  order,
  action,
}: Pick<GroupPhotos, "combined" | "photos"> & {
  order?: number[];
  action?: (photo: CombinedPhoto) => ReactNode;
}) {
  return (
    <QueryResult
      query={{ isPending: combined.isPending, error: combined.error, data: photos }}
      pendingLabel="Reading ALLPHOTOS.json…"
    >
      {(found) =>
        found.length === 0 ? (
          <NoPhotos />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
            {albumPhotoOrder(found, order).map((photo, i) => (
              <li key={`${photoText(photo, FILE) ?? ""}-${i}`}>
                <PhotoTile photo={photo} action={action?.(photo)} />
              </li>
            ))}
          </ul>
        )
      }
    </QueryResult>
  );
}

function NoPhotos() {
  return (
    <EmptyNote>
      No photos yet. Add them on the{" "}
      <Link to="/gallery" className="text-foreground underline underline-offset-4">
        Gallery
      </Link>{" "}
      or a photo's page.
    </EmptyNote>
  );
}

/** What to call a photo: its title, or else its original file name. */
export function photoName(photo: CombinedPhoto): string {
  return photoText(photo, TITLE) ?? photoText(photo, FILE) ?? "Untitled";
}

/**
 * The photo's Square Thumbnail from the offline copy, so it still shows without the internet, or
 * else its Small version, from the offline copy too.
 */
export function squareUrl(photo: CombinedPhoto): string | undefined {
  return squareImages(photo)?.square ?? tileImageUrl(photo);
}

/** The photo at the largest size worth opening in a lightbox. */
function fullUrl(photo: CombinedPhoto): string | undefined {
  return photoImage(photo, "xlarge") ?? photoImage(photo, "full");
}

/** A photo's Square Thumbnail and title, opening the photo full size, with `action` over its corner. */
export function PhotoTile({ photo, action }: { photo: CombinedPhoto; action?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = photoName(photo);
  const square = squareUrl(photo);
  const full = fullUrl(photo);
  return (
    <figure className="group/tile relative flex flex-col gap-1.5">
      {action}
      {square && !failed ? (
        <button
          type="button"
          title="Show it full size"
          disabled={!full}
          onClick={() => setOpen(true)}
          className="focus-visible:ring-ring bg-muted aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg border outline-none focus-visible:ring-2"
        >
          <img
            src={square}
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="size-full object-cover"
          />
        </button>
      ) : (
        <div className="bg-muted/40 text-muted-foreground flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border text-xs">
          <ImageOffIcon className="size-5" aria-hidden />
          No image
        </div>
      )}
      <figcaption className="truncate text-xs" title={name}>
        {name}
      </figcaption>
      {full && (
        <ImageLightbox
          open={open}
          onClose={() => setOpen(false)}
          title={name}
          src={full}
          description={`${name} at full size.`}
        />
      )}
    </figure>
  );
}
