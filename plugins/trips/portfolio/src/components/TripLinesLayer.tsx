import { Layer, Source } from "@vis.gl/react-maplibre";
import { TripFlowLayer } from "#components/TripFlowLayer";
import { type TripLinesMap, useShownTripLines } from "#utils/trip-lines-map";
import type { MapLayerProps } from "@servenup/portfolio/src/utils/map-layer-extension";
import type { PlacedPhoto } from "@servenup/portfolio/src/utils/map-photos";
import { useIsDark } from "@servenup/shared/utils/map-theme";
import { tripLineLayers } from "@servenup/shared/utils/trip-line-layers";

/**
 * The trip lines of the days the map's photos were taken, from TRIPLINES.geo.json: walks in blue,
 * drives in solid light blue, lines that run over an earlier one drawn to its side, a Trip's ferries in teal dots and flights as pink dashed arcs, hops along a transit line in its color and others dashed, and areas
 * shaded light blue, with a light running along each line the way it was travelled when `flow` is on. Nothing while
 * `show` is off or there are none, and none of the `hidden` Trips.
 */
export function TripLinesLayer({
  photos,
  show,
  flow,
  hidden,
}: {
  photos: PlacedPhoto[];
  show: boolean;
  /** Whether a light runs along each line the way it was travelled. */
  flow: boolean;
  /** The Trips whose lines are left out, turned off in the Places menu's Trip tab. */
  hidden: string[];
}) {
  const data = useShownTripLines(photos, show, hidden);
  const dark = useIsDark();
  return data ? <TripLinesSource data={data} dark={dark} flow={flow} /> : null;
}

/** The trip lines as the Maps plugin's map draws them, following its display options. */
export function TripMapLayer({ photos, display }: MapLayerProps) {
  return (
    <TripLinesLayer
      photos={photos}
      show={display.tripLines}
      flow={display.tripFlow}
      hidden={display.hiddenTrips}
    />
  );
}

interface TripLinesSourceProps {
  data: TripLinesMap;
  dark: boolean;
  flow: boolean;
}

function TripLinesSource({ data, dark, flow }: TripLinesSourceProps) {
  return (
    <Source id="trip-lines" type="geojson" data={data} lineMetrics>
      {tripLineLayers(dark).map((layer) => (
        <Layer key={layer.id} {...layer} />
      ))}
      {flow && <TripFlowLayer />}
    </Source>
  );
}
