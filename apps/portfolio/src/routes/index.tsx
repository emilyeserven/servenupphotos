import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { HomepageTiles } from "#components/homepage-tiles";
import { HomepageTitle } from "#components/homepage-title";
import { PhotoBackdrop } from "#components/photo-backdrop";
import { ALIGN_CLASS, type HomepageLayout, homepageLayout } from "#utils/homepage-layout";
import { homepagePhotos } from "#utils/homepage-photos";
import { rememberSpotlightPhoto, spotlightStart } from "#utils/last-spotlight-photo";
import { mainViews, minorViews } from "#utils/portfolio-views";
import { siteLook, siteName } from "#utils/site-look";
import { HOMEPAGE_ZONE, UPRIGHT_PHONE_QUERY } from "#utils/spotlight-zones";
import { useMediaQuery } from "#utils/use-media-query";
import { cn } from "@servenup/shared/utils/utils";

export const Route = createFileRoute("/")({
  component: Homepage,
});

// Worked out once: the photos only change with a new build.
const backdropPhotos = homepagePhotos();
const phoneBackdropPhotos = homepagePhotos(undefined, true);

/**
 * The views with a tile on the homepage: the main ones (Map, Timeline, Color and Grid). The lesser
 * ones (Albums, Tags, …) are only in the site menu, unless every main view's plugin is off: then
 * they get the tiles, so the homepage still leads somewhere.
 */
const homepageViews = mainViews.length > 0 ? mainViews : minorViews;

/** Saves the homepage photo showing now, so the next visit starts on the one after it. */
const rememberHomepagePhoto = (photo: { id: number }) =>
  rememberSpotlightPhoto(HOMEPAGE_ZONE, photo);

/** The portfolio's front door: each way to explore the photos, over photos fading in and out. */
function Homepage() {
  const phone = useMediaQuery(UPRIGHT_PHONE_QUERY);
  const photos = phone ? phoneBackdropPhotos : backdropPhotos;
  // Picked once per visit, from the photo this browser showed last, so each visit starts on a new one.
  const [start] = useState(() => spotlightStart(HOMEPAGE_ZONE, photos));
  const layout = homepageLayout(siteLook().homepage);
  return (
    <div className="relative flex min-h-svh flex-col items-center px-4 py-20 text-white sm:px-10">
      <PhotoBackdrop
        photos={photos}
        start={start}
        onShow={rememberHomepagePhoto}
        captionPlace={layout.photoName}
      />
      <HomepageContent layout={layout} />
    </div>
  );
}

/**
 * The homepage's name or logo and its tiles, lined up on the side its layout says: the tiles right
 * under the name, with the two together in the middle of the screen, or along the top or bottom,
 * with the name in the middle on its own.
 */
function HomepageContent({ layout: { align, tiles } }: { layout: HomepageLayout }) {
  const { column, row } = ALIGN_CLASS[align];
  const tileRow = <HomepageTiles views={homepageViews} className={row} />;
  return (
    <div className={cn("relative z-10 flex w-full max-w-5xl flex-1 flex-col gap-8", column)}>
      {tiles === "top" && tileRow}
      <div className={cn("flex flex-1 flex-col justify-center gap-8", column)}>
        <HomepageTitle name={siteName()} logo={siteLook().logo} />
        {tiles === "under-title" && tileRow}
      </div>
      {tiles === "bottom" && tileRow}
    </div>
  );
}
