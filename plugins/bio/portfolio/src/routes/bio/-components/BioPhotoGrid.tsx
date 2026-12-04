import type { BioPhoto, BioPortrait } from "virtual:bio";
import { PhotoThumbnailButton } from "@servenup/portfolio/src/components/photo-thumbnail";
import type { ImagePhoto } from "@servenup/portfolio/src/components/photo-tiles";
import { showablePhoto } from "@servenup/portfolio/src/utils/shown-photo";

/**
 * The bio's photos in order: each portfolio photo as a tile that opens it in the lightbox, and each
 * self-portrait as a picture of its own, which no other page shows. A portfolio photo that's no
 * longer showable, such as a Lower Tier one, is left out.
 */
export function BioPhotoGrid({
  photos,
  onOpen,
}: {
  photos: readonly BioPhoto[];
  onOpen: (photo: ImagePhoto) => void;
}) {
  if (photos.length === 0) return null;
  return (
    <ul className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 px-1 sm:grid-cols-3 sm:px-2 lg:grid-cols-4">
      {photos.map((p) =>
        "photo" in p ? (
          <PortfolioTile key={p.photo} id={p.photo} onOpen={onOpen} />
        ) : (
          <PortraitTile key={p.portrait.image} portrait={p.portrait} />
        ),
      )}
    </ul>
  );
}

/** One of the portfolio's photos on the bio, opening it in the lightbox. */
function PortfolioTile({ id, onOpen }: { id: number; onOpen: (photo: ImagePhoto) => void }) {
  const photo = showablePhoto(id);
  if (!photo) return null;
  return (
    <li>
      <PhotoThumbnailButton
        image={photo.image}
        title={photo.title}
        onOpen={() => onOpen(photo)}
        className="aspect-square w-full"
      />
    </li>
  );
}

/** A self-portrait, uploaded for the bio alone. */
function PortraitTile({ portrait }: { portrait: BioPortrait }) {
  return (
    <li>
      <img
        src={portrait.small}
        srcSet={`${portrait.small} 500w, ${portrait.image} 1800w`}
        sizes="(min-width: 640px) 33vw, 50vw"
        alt={portrait.alt}
        width={portrait.width}
        height={portrait.height}
        loading="lazy"
        className="aspect-square w-full rounded-md object-cover"
      />
    </li>
  );
}
