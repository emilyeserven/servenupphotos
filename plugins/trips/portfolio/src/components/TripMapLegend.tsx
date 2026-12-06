import { lineItems } from "#utils/map-legend-lines";
import { useShownTripLines } from "#utils/trip-lines-map";
import {
  type LegendRow,
  MapLegendRows,
  shownRows,
} from "@servenup/portfolio/src/components/map-legend-rows";
import {
  AreaSymbol,
  DriveSymbol,
  FerrySymbol,
  FlightSymbol,
  HopSymbol,
  RideSymbol,
  WalkSymbol,
} from "@servenup/portfolio/src/components/map-legend-symbols";
import type { MapLayerLegendProps } from "@servenup/portfolio/src/utils/map-layer-extension";

/**
 * The map key's rows for the trip lines it draws under the photos, and for a line's shaded area
 * unless the key already lists an area; nothing while it draws none.
 */
export function TripMapLegend({ photos, display, dark, listed }: MapLayerLegendProps) {
  const trips = useShownTripLines(photos, display.tripLines, display.hiddenTrips);
  const items = lineItems(trips);
  const rows: LegendRow[] = shownRows([
    [items.walk, <WalkSymbol dark={dark} key="walk" />, "Walk"],
    [
      items.rides.length > 0,
      <RideSymbol colors={items.rides} dark={dark} key="ride" />,
      "Bus, subway or train",
    ],
    [items.drive, <DriveSymbol dark={dark} key="drive" />, "Drive"],
    [items.ferry, <FerrySymbol dark={dark} key="ferry" />, "Ferry"],
    [items.flight, <FlightSymbol dark={dark} key="flight" />, "Flight"],
    [items.hop, <HopSymbol dark={dark} key="hop" />, "Other trip"],
    [items.area && !listed.has("Area"), <AreaSymbol dark={dark} key="area" />, "Area"],
  ]);
  return rows.length > 0 ? <MapLegendRows rows={rows} /> : null;
}
