import { createFileRoute, notFound } from "@tanstack/react-router";
import { UserRoundIcon } from "lucide-react";
import { useMemo } from "react";
import { bio, hasBio } from "virtual:bio";
import { BioPhotoGrid } from "#routes/bio/-components/BioPhotoGrid";
import { AlbumText } from "@servenup/portfolio/src/components/album-rows";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import type { ImagePhoto } from "@servenup/portfolio/src/components/photo-tiles";
import { SiteHomeLink } from "@servenup/portfolio/src/components/site-home-link";
import {
  parseShownPhoto,
  showablePhoto,
  type ShownPhotoSearch,
  useShownPhoto,
} from "@servenup/portfolio/src/utils/shown-photo";

export const Route = createFileRoute("/bio/")({
  // A bio with no text or photos isn't a page yet, as the site menu doesn't list it.
  beforeLoad: () => {
    if (!hasBio) throw notFound();
  },
  validateSearch: (search: Record<string, unknown>): ShownPhotoSearch => parseShownPhoto(search),
  component: BioPage,
});

/** The bio's portfolio photos the lightbox can show, in the bio's order. */
function useBioPhotos(): ImagePhoto[] {
  return useMemo(
    () => bio.photos.flatMap((p) => ("photo" in p ? (showablePhoto(p.photo) ?? []) : [])),
    [],
  );
}

/** The bio the photographer wrote in the pipeline, in Markdown, with their self-portraits and photos in order. */
function BioPage() {
  const { shown, show, close } = useShownPhoto();
  const photos = useBioPhotos();
  return (
    <div className="flex w-full flex-col gap-8 px-3 py-16 sm:px-4">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-baseline gap-x-4 gap-y-1 px-1 sm:px-2">
        <SiteHomeLink className="basis-full" />
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <UserRoundIcon className="size-8 text-muted-foreground" aria-hidden />
          Bio
        </h1>
      </header>
      <AlbumText text={bio.text} />
      <BioPhotoGrid photos={bio.photos} onOpen={show} />
      <PhotoLightbox photo={shown} photos={photos} onShow={show} onClose={close} />
    </div>
  );
}
