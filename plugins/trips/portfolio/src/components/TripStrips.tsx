import { TripStrip } from "#components/TripStrip";
import { shownPhotos, storyDays, type TripPage, tripPages } from "#utils/trip-pages";
import type { AlbumsSectionProps } from "@servenup/portfolio/src/utils/albums-extension";
import { newestWithImages, type ImagePhoto } from "@servenup/portfolio/src/utils/spotlight-zones";
import { photos as allPhotos } from "@servenup/shared/utils/all-photos";

/** Every photo with images, newest first, which the Trip pages' stories pick theirs from. */
const withImages = newestWithImages(allPhotos);

/** The Trip pages with photos, newest first, each with the photos its story shows, in order. */
const tripStrips: { page: TripPage; photos: ImagePhoto[] }[] = tripPages
  .map((page) => ({ page, photos: shownPhotos(storyDays(page, withImages)) }))
  .filter((trip) => trip.photos.length > 0);

/** The photos the strips show, the first five of each Trip's, for the Albums page's photo viewer. */
export const tripStripPhotos: ImagePhoto[] = tripStrips.flatMap((t) => t.photos.slice(0, 5));

/**
 * The Albums page's Trips section, after the albums: each Trip page's strip under its own heading,
 * the story of each Trip written day by day on the pipeline's Trip Lines page. Nothing while no Trip
 * page has photos.
 */
export function TripStrips({ onOpen }: AlbumsSectionProps) {
  if (tripStrips.length === 0) return null;
  return (
    <section aria-labelledby="trips" className="flex flex-col gap-10">
      <div>
        <h2 id="trips" className="text-2xl font-semibold tracking-tight">
          Trips
        </h2>
        <p className="mt-1 text-muted-foreground">The story of each trip, day by day.</p>
      </div>
      {tripStrips.map(({ page, photos }) => (
        <TripStrip key={page.id} page={page} photos={photos} onOpen={onOpen} />
      ))}
    </section>
  );
}
