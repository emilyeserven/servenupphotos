import { createFileRoute } from "@tanstack/react-router";
import { BookImage } from "lucide-react";
import { AlbumStrip } from "@servenup/portfolio/src/components/album-strip";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import { SiteHomeLink } from "@servenup/portfolio/src/components/site-home-link";
import { coverPhotos } from "@servenup/portfolio/src/utils/album-layout";
import { albumsExtensions } from "@servenup/portfolio/src/utils/albums-plugins";
import {
  parseShownPhoto,
  type ShownPhotoSearch,
  useShownPhoto,
} from "@servenup/portfolio/src/utils/shown-photo";
import { albumPhotos } from "@servenup/portfolio/src/utils/spotlight-zones";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { albums, albumShown, albumTree } from "@servenup/shared/utils/groups";

export const Route = createFileRoute("/albums/")({
  validateSearch: (search: Record<string, unknown>): ShownPhotoSearch => parseShownPhoto(search),
  component: AlbumsView,
});

// Worked out once: the photos only change with a new build. Albums without photos, and hidden
// ones, are left out.
const strips = albumTree()
  .filter((album) => albumShown(album.id))
  .map((album) => ({
    album,
    parent: albums.find((other) => other.id === album.parent),
    photos: albumPhotos(album.id),
  }))
  .filter((strip) => strip.photos.length > 0);
// Every photo shown in a strip or a plugin's section once, for the lightbox to step through.
const allInAlbums = [
  ...new Map(
    [
      ...strips.flatMap((s) => coverPhotos(s.album, s.photos)),
      ...albumsExtensions.flatMap((e) => e.photos),
    ].map((p) => [p.id, p]),
  ).values(),
];

/**
 * Each album, in the order set on the pipeline, with a strip of its photos and its sub-albums',
 * linked to its own page.
 */
function AlbumsView() {
  const { shown, show, close } = useShownPhoto();
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-16 sm:px-6">
      <header>
        <SiteHomeLink className="mb-1" />
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <BookImage className="size-8 text-muted-foreground" aria-hidden />
          Albums
        </h1>
        <p className="mt-2 text-muted-foreground">
          A few photos from each album. Open one to see them all, full size.
        </p>
      </header>
      {strips.length === 0 && albumsExtensions.every((e) => e.photos.length === 0) && (
        <EmptyNote>No albums have photos yet.</EmptyNote>
      )}
      {strips.map(({ album, parent, photos }) => (
        <AlbumStrip key={album.id} album={album} parent={parent} photos={photos} onOpen={show} />
      ))}
      {albumsExtensions.map(({ id, Section }) => (
        <Section key={id} onOpen={show} />
      ))}
      <PhotoLightbox photo={shown} photos={allInAlbums} onShow={show} onClose={close} />
    </div>
  );
}
