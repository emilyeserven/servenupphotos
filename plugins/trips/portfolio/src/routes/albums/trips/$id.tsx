import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { TripStory } from "#components/TripStory";
import {
  pageDates,
  pageTexts,
  pageTitle,
  shownPhotos,
  storyDays,
  type TripPage,
  tripPages,
} from "#utils/trip-pages";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import { SiteHomeLink } from "@servenup/portfolio/src/components/site-home-link";
import { isPageOn } from "@servenup/portfolio/src/utils/plugin-pages";
import {
  parseShownPhoto,
  type ShownPhotoSearch,
  useShownPhoto,
} from "@servenup/portfolio/src/utils/shown-photo";
import { newestWithImages } from "@servenup/portfolio/src/utils/spotlight-zones";
import { photos } from "@servenup/shared/utils/all-photos";
import { count } from "@servenup/shared/utils/words";

export const Route = createFileRoute("/albums/trips/$id")({
  validateSearch: (search: Record<string, unknown>): ShownPhotoSearch => parseShownPhoto(search),
  component: TripView,
});

/** The page's column of header and story. */
const PAGE = "flex w-full flex-col gap-8 py-16";

/** The text's column, narrower than the photos. */
const NARROW = "mx-auto w-full max-w-5xl px-4 sm:px-6";

/** A Trip page: the story of a Trip's days, written on the pipeline's Trip Lines page. */
function TripView() {
  const { id } = Route.useParams();
  const page = tripPages.find((p) => p.id === id);
  return (
    <div className={PAGE}>
      <TripHeader title={page ? pageTitle(page) : "No Trip"} dates={page && pageDates(page)} />
      {page ? (
        <TripFound page={page} />
      ) : (
        <p className={`${NARROW} text-muted-foreground`}>There&apos;s no Trip with the ID {id}.</p>
      )}
    </div>
  );
}

/** The link back to the Albums page while the Albums plugin is on, then the Trip's name and days. */
function TripHeader({ title, dates }: { title: string; dates?: string }) {
  return (
    <header className={NARROW}>
      <SiteHomeLink className="mb-2 block w-fit" />
      {isPageOn("/albums") && (
        <Link
          to="/albums"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Albums
        </Link>
      )}
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{title}</h1>
      {dates && <p className="mt-2 text-muted-foreground">{dates}</p>}
    </header>
  );
}

/** The Trip's days and their photos, each photo opening the viewer, which steps through them all. */
function TripFound({ page }: { page: TripPage }) {
  const { shown, show, close } = useShownPhoto();
  const withImages = newestWithImages(photos);
  const days = storyDays(page, withImages);
  const inOrder = shownPhotos(days);
  return (
    <>
      <p className={`${NARROW} text-sm text-muted-foreground`}>{count(inOrder.length, "photo")}.</p>
      <TripStory days={days} texts={pageTexts(page, withImages)} onOpen={show} />
      <PhotoLightbox photo={shown} photos={inOrder} onShow={show} onClose={close} />
    </>
  );
}
