import type { LngLatBounds } from "maplibre-gl";
import { BrowseInViewButton } from "#components/BrowseInViewButton";
import { CopyMapLinkButton } from "#components/CopyMapLinkButton";
import { MapDisplayOptions } from "#components/MapDisplayOptions";
import { MapLegend } from "#components/MapLegend";
import { MapPlacePicker } from "#components/MapPlacePicker";
import { MapViewControls } from "#components/MapViewControls";
import { NearestInGridButton } from "#components/NearestInGridButton";
import { PlaceAreaLayer } from "#components/PlaceAreaLayer";
import { ViewInGridButton } from "#components/ViewInGridButton";
import { gridFiltersFor } from "#utils/map-grid-link";
import { useShownArea } from "#utils/place-areas";
import type { MapDisplay } from "@servenup/portfolio/src/utils/map-display";
import { type PlacedPhoto, placedPhotos } from "@servenup/portfolio/src/utils/map-photos";
import { mapLayers } from "@servenup/portfolio/src/utils/map-plugins";
import {
  parseVisualFilters,
  type VisualSearch,
} from "@servenup/portfolio/src/utils/visual-filters";
import { MoreFilterControls } from "@servenup/shared/components/photo-filters";
import { visualsOwnFilters } from "@servenup/shared/components/visuals-picker";
import {
  filterPhotos,
  parseFilters,
  type PhotoFilters,
} from "@servenup/shared/utils/photo-filters";

/**
 * The map's controls under its title: **Places**, which moves the map to a place and shades its
 * area while it's pointed at and once it's picked, when it has one (see place-areas.ts), with a tab
 * from each plugin's map layer (such as Trips' **Trip** tab), each plugin's layer under the
 * markers (such as Trips' lines), the zoom-out button, the display options, then
 * **More filters** (Groups, When and Visuals), **View in grid**, **Nearest here**, **Browse** and **Copy link**. The map's
 * key, in its bottom left corner, is drawn from here too, as it explains the shaded place area.
 */
export function MapControls({
  search,
  drawn,
  view,
  display,
  onDisplayChange,
  onReset,
  onGoTo,
  browsable,
  onBrowse,
}: {
  /** The map's URL search, with its filters. */
  search: Record<string, unknown>;
  /** The photos the filters leave, which the map draws. */
  drawn: PlacedPhoto[];
  /** What the map shows, or null before it's drawn. */
  view: LngLatBounds | null;
  display: MapDisplay;
  onDisplayChange: (change: Partial<MapDisplay>) => void;
  onReset: () => void;
  /** Moves the map to show the photos, those of a place picked in **Places**. */
  onGoTo: (photos: PlacedPhoto[]) => void;
  /** The photos in view the photo viewer can step through, newest first. */
  browsable: PlacedPhoto[];
  onBrowse: (photo: PlacedPhoto, photos: PlacedPhoto[]) => void;
}) {
  const area = useShownArea();
  const filters = parseFilters(search);
  const visuals = parseVisualFilters(search);
  return (
    <MapViewControls
      onReset={onReset}
      places={
        <MapPlacePicker
          photos={drawn}
          onPick={(photos, value) => {
            area.pick(value);
            onGoTo(photos);
          }}
          onHover={area.hover}
          display={display}
          onDisplayChange={onDisplayChange}
        />
      }
    >
      <PlaceAreaLayer {...area.shown} />
      {mapLayers.map(({ plugin, Layer }) => (
        <Layer key={plugin} photos={drawn} display={display} onDisplayChange={onDisplayChange} />
      ))}
      <MapLegend
        photos={drawn}
        display={display}
        onDisplayChange={onDisplayChange}
        area={area.shown}
      />
      <MapDisplayOptions display={display} onChange={onDisplayChange} />
      <MoreFilterControls
        photos={placedPhotos}
        own={visualsOwnFilters(filterPhotos(placedPhotos, filters), visuals)}
      >
        <ViewInGridButton filters={gridLink(gridFiltersFor(drawn, view, filters), visuals)} />
        <NearestInGridButton filters={{ ...filters, ...visuals }} view={view} />
        <BrowseInViewButton photos={browsable} onOpen={onBrowse} />
        <CopyMapLinkButton drawn={drawn} view={view} />
      </MoreFilterControls>
    </MapViewControls>
  );
}

/** The Grid's filters for the photos in view, with Visuals' filters too; null with none in view. */
function gridLink(filters: PhotoFilters | null, visuals: VisualSearch): PhotoFilters | null {
  return filters && { ...filters, ...visuals };
}
