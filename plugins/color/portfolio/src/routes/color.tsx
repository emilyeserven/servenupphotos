import { createFileRoute, redirect } from "@tanstack/react-router";
import { ColorDisplayOptions } from "#components/ColorDisplayOptions";
import { type ColorLayout, ColorLayoutControl } from "#components/ColorLayoutControl";
import { ColorViewFilters } from "#components/ColorViewFilters";
import { ColorWheel } from "#components/ColorWheel";
import { ShadeSpectrum } from "#components/ShadeSpectrum";
import { colorDisplay, type ColorDisplaySearch, parseColorDisplay } from "#utils/color-display";
import { colorView } from "#utils/color-view";
import { lightnessExtent } from "#utils/lightness-range";
import { FloatingHeader } from "@servenup/portfolio/src/components/floating-header";
import { gridOn } from "@servenup/portfolio/src/components/grid-link";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import { ViewPlaceholderCard } from "@servenup/portfolio/src/components/view-placeholder";
import {
  parseShownPhoto,
  type ShownPhotoSearch,
  useShownPhoto,
} from "@servenup/portfolio/src/utils/shown-photo";
import { useRememberViewOptions } from "@servenup/portfolio/src/utils/view-options";
import { photos as allPhotos } from "@servenup/shared/utils/all-photos";
import {
  type ColorFilters,
  parseColorFilters,
  vividEnough,
} from "@servenup/shared/utils/color-search";
import type { VividMeasure } from "@servenup/shared/utils/color-sort";
import { isBlackAndWhite } from "@servenup/shared/utils/photo-colors";
import type { Photo, PhotoImage } from "@servenup/shared/utils/photos";

interface ColorSearch extends ColorFilters, ColorDisplaySearch {
  /**
   * Set to show the black and white photos along a spectrum from black to white; left out for
   * the color photos on the color wheel. "grid" is only read from older links, which go to the
   * Grid page.
   */
  view?: Exclude<ColorLayout, "wheel"> | "grid";
}

export const Route = createFileRoute("/color")({
  validateSearch: (search: Record<string, unknown>): ColorSearch & ShownPhotoSearch => ({
    ...parseColorFilters(search),
    ...viewOf(search.view),
    ...measureOf(search.measure),
    ...parseColorDisplay(search),
    ...parseShownPhoto(search),
  }),
  // The Color page's grid moved to the Grid page, sorted by color, with the same color filters.
  // While the Grid plugin is off, such a link shows the wheel instead.
  beforeLoad: ({ search }) => {
    if (search.view !== "grid" || !gridOn) return;
    // The Grid plugin's page, by a plain path, since its folder may be deleted (gridOn is false then).
    throw redirect({
      to: "/grid" as never,
      search: { ...parseColorFilters(search), sort: "color" } as never,
    });
  },
  component: ColorView,
});

/** A photo with resized versions in R2 and its colors saved, which is all this page can show. */
type ColorPhoto = Photo & { image: PhotoImage; vividness: number; peakVividness: number };

/** The `?view=` to keep: the Black & white view, or the grid from older links. */
function viewOf(view: unknown): ColorSearch {
  return view === "mono" || view === "grid" ? { view } : {};
}

/** The `?measure=` to keep: average, since peak is this page's default and left out. */
function measureOf(measure: unknown): ColorSearch {
  return { measure: measure === "average" ? "average" : undefined };
}

/** The vividness measure the page uses: peak unless the URL says average. */
function measureFor(search: ColorSearch): VividMeasure {
  return search.measure ?? "peak";
}

// Newest first.
const colorPhotos = allPhotos
  .filter(
    (photo): photo is ColorPhoto =>
      photo.image !== null && photo.palette.length > 0 && hasVividness(photo),
  )
  .toSorted((a, b) => b.takenAt.getTime() - a.takenAt.getTime());

/** Whether the photo's colors were saved with how vivid they are. */
function hasVividness(photo: Photo): boolean {
  return photo.vividness !== null && photo.peakVividness !== null;
}

/** Photos browsed by their colors: every photo, or the ones with much of one hue bucket or shade. */
function ColorView() {
  const search = Route.useSearch();
  const { shown, show, close } = useShownPhoto();
  useRememberViewOptions("/color", { ...viewOf(search.view), ...parseColorDisplay(search) });
  if (colorPhotos.length === 0) return <ViewPlaceholderCard view={colorView} />;
  const layout = search.view === "mono" ? "mono" : "wheel";
  const shownPhotos = photosFor(search, layout);

  return (
    // Like the Map, the page fills the window, with the title and controls floating at the top
    // and the wheel or chart below them.
    <div className="relative h-svh min-h-[34rem] w-full">
      <FloatingHeader icon={colorView.icon} title={colorView.label} count={shownPhotos.length}>
        <div className="flex flex-wrap items-center gap-2">
          <ColorLayoutControl layout={layout} />
          <ColorDisplayOptions display={colorDisplay(search)} mono={layout === "mono"} />
          <ColorViewFilters vivid={search.vivid} measure={measureFor(search)} />
        </div>
      </FloatingHeader>
      <div className={VIEW_FRAME[layout]}>
        <ColorLayoutView layout={layout} photos={shownPhotos} search={search} onOpen={show} />
      </div>
      <PhotoLightbox photo={shown} photos={shownPhotos} onShow={show} onClose={close} />
    </div>
  );
}

/** The photos the layout shows: the color ones on the wheel, or the black and white ones on the chart. */
function photosFor(search: ColorSearch, layout: ColorLayout): ColorPhoto[] {
  const filters = { ...search, measure: measureFor(search) };
  return vividEnough(layout === "mono" ? monoPhotos : wheelPhotos, filters);
}

// The photos with color, for the wheel.
const wheelPhotos = colorPhotos.filter((photo) => !isBlackAndWhite(photo.palette));

// The black and white photos, darkest first, for the Black & white view.
const monoPhotos = colorPhotos
  .filter((photo) => isBlackAndWhite(photo.palette))
  .toSorted((a, b) => lightnessOf(a) - lightnessOf(b));

// The range of lightness the black and white photos cover, the Black & white chart's ends.
const MONO_EXTENT = lightnessExtent(monoPhotos.map(lightnessOf));

/** A photo's average lightness, the middle gray when it has none saved. */
function lightnessOf(photo: ColorPhoto): number {
  return photo.lightness ?? 50;
}

/** The photos on the color wheel, or the black-to-white chart. */
function ColorLayoutView({
  layout,
  photos,
  search,
  onOpen,
}: {
  layout: ColorLayout;
  photos: ColorPhoto[];
  search: ColorSearch;
  onOpen: (photo: ColorPhoto) => void;
}) {
  const measure = measureFor(search);
  const display = colorDisplay(search);
  if (layout === "mono") {
    return (
      <ShadeSpectrum
        photos={photos}
        measure={measure}
        extent={MONO_EXTENT}
        display={display}
        onOpen={onOpen}
      />
    );
  }
  return <ColorWheel photos={photos} measure={measure} display={display} onOpen={onOpen} />;
}

/**
 * Where each view sits: below the floating controls, which keep the page's background behind them.
 * The chart's top fades in from it (`fadeTop`); the wheel starts a little further down, more on
 * wider screens where there's room for it.
 */
const VIEW_FRAME: Record<ColorLayout, string> = {
  wheel: "absolute inset-x-0 bottom-0 top-38 pt-2 md:top-20 md:pt-8",
  mono: "absolute inset-x-0 bottom-0 top-38 md:top-20",
};
