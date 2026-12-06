import {
  Layer,
  Map,
  Marker,
  NavigationControl,
  Source,
  type LayerProps,
} from "@vis.gl/react-maplibre";
import { setWorkerUrl } from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { FenceAreas } from "#components/trip-lines/FenceAreas";
import { lineFeatures, pointsBounds } from "#components/trip-lines/route-geometry";
import "maplibre-gl/dist/maplibre-gl.css";
import { ViaNumber } from "#components/trip-lines/ViaList";
import { VISIT_ICONS } from "#components/trip-lines/visit-icons";
import type { TripFence, TripPoint, TripSegment, TripVisit } from "#queries/trip-lines";
import type { TripPhoto } from "#utils/trip-days";
import { fenceCorners } from "#utils/trip-fences";
import { PipelineCoordinatesMenu } from "@servenup/client-pipeline/src/components/map-coordinates";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import {
  MAP_STYLES,
  tripLinePaint,
  tripLineStyle,
  useIsDark,
} from "@servenup/shared/utils/map-theme";
import { LANE_OFFSET, withLanes } from "@servenup/shared/utils/trip-lanes";

setWorkerUrl(maplibreWorkerUrl);

/** The line's opacity: full, or faint when outside the group shown on its own. */
function opacity(full: number): ["case", ["get", string], number, number] {
  return ["case", ["get", "faded"], 0.15, full];
}

/** A line of the mode and kind given, as every map draws it. */
function mapStyle(mode: string, onLine: boolean, dark: boolean) {
  return tripLineStyle(mode, { onLine }, dark);
}

/** The round ends and corners of the solid lines. */
const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/** Walking, a solid line, fainter for a preview. */
function walkLayer(preview: boolean, dark: boolean): LayerProps {
  return {
    id: "trip-walk",
    type: "line",
    filter: ["==", ["get", "mode"], "walk"],
    layout: ROUND,
    paint: {
      ...tripLinePaint(mapStyle("walk", false, dark)),
      "line-opacity": opacity(preview ? 0.5 : 0.9),
      "line-offset": LANE_OFFSET,
    },
  };
}

/** A drive, a solid light blue line like the portfolio's map. */
function driveLayer(dark: boolean): LayerProps {
  return {
    id: "trip-drive",
    type: "line",
    filter: ["==", ["get", "mode"], "car"],
    layout: ROUND,
    paint: {
      ...tripLinePaint(mapStyle("car", false, dark)),
      "line-opacity": opacity(1),
      "line-offset": LANE_OFFSET,
    },
  };
}

/**
 * A hop by train, subway, bus or transit not drawn along a line's track, a dashed line: in its line's
 * color when one was picked, else the hop purple.
 */
function hopLayer(dark: boolean): LayerProps {
  const style = mapStyle("train", false, dark);
  return {
    id: "trip-hop",
    type: "line",
    filter: [
      "all",
      ["!", ["in", ["get", "mode"], ["literal", ["walk", "car"]]]],
      ["!", ["get", "onLine"]],
    ],
    paint: {
      ...tripLinePaint(style),
      "line-color": ["coalesce", ["get", "colour"], style.color],
      "line-opacity": opacity(1),
      "line-offset": LANE_OFFSET,
    },
  };
}

/** A hop along the track of the line it rode, solid in that line's color. */
function lineLayer(dark: boolean): LayerProps {
  const style = mapStyle("train", true, dark);
  return {
    id: "trip-transit-line",
    type: "line",
    filter: ["get", "onLine"],
    layout: ROUND,
    paint: {
      ...tripLinePaint(style),
      "line-color": ["coalesce", ["get", "colour"], style.color],
      "line-opacity": opacity(0.9),
      "line-offset": LANE_OFFSET,
    },
  };
}

interface RouteMapProps {
  day: string;
  photos: TripPhoto[];
  segments: TripSegment[];
  /** A preview not yet saved, drawn fainter. */
  preview?: boolean;
  /** The photo pointed at in the strip. */
  highlighted?: number;
  /** The name of the group shown on its own, the others faded. */
  focus?: string;
  /** The day's spots with no photo. */
  ends: TripPoint[];
  /** Picks a spot on the map, while the editor is waiting for one. */
  onPick?: (point: TripPoint) => void;
  /** The via points that shape the line, in route order (numbered so), each with where it is in the draft. */
  vias?: { key: string; index: number; point: TripPoint }[];
  /** Moves a via point, or removes it with null; left out, they can't be changed. */
  onMoveVia?: (key: string, index: number, point: TripPoint | null) => void;
  /** The trip stops along the route, as pins. */
  visits?: TripVisit[];
  /** The areas photos without an exact spot were taken in, shaded. */
  fences?: TripFence[];
}

/** The day's lines, each that runs over an earlier one in a lane to its side. */
function lanes(lines: ReturnType<typeof lineFeatures>) {
  return { ...lines, features: withLanes(lines.features) };
}

/** The day's photos as numbered dots, and its trip line drawn through them. */
export function RouteMap({
  day,
  photos,
  segments,
  preview,
  highlighted,
  focus,
  ends,
  onPick,
  vias = [],
  onMoveVia,
  visits = [],
  fences = [],
}: RouteMapProps) {
  const bounds = pointsBounds([...photos, ...ends, ...visits, ...fenceCorners(fences)]);
  const dark = useIsDark();
  return (
    <div
      className={cn("h-80 overflow-hidden rounded-md border md:h-96", onPick && "cursor-crosshair")}
    >
      <Map
        key={day}
        initialViewState={{ bounds, fitBoundsOptions: { padding: 40, maxZoom: 16 } }}
        mapStyle={dark ? MAP_STYLES.dark : MAP_STYLES.light}
        cursor={onPick ? "crosshair" : undefined}
        onClick={(e) => onPick?.({ latitude: e.lngLat.lat, longitude: e.lngLat.lng })}
      >
        <NavigationControl position="bottom-right" showCompass={false} />
        <FenceAreas fences={fences} dark={dark} />
        <Source id="trip-line" type="geojson" data={lanes(lineFeatures(segments, photos, focus))}>
          <Layer {...walkLayer(preview === true, dark)} />
          <Layer {...hopLayer(dark)} />
          <Layer {...driveLayer(dark)} />
          <Layer {...lineLayer(dark)} />
        </Source>
        {photos.map((p, i) => (
          <Marker key={p.id} latitude={p.latitude} longitude={p.longitude}>
            <PhotoDot n={i + 1} highlighted={p.id === highlighted} />
          </Marker>
        ))}
        {vias.map(({ key, index, point }, n) => (
          <Marker
            key={`via-${key}-${index}`}
            latitude={point.latitude}
            longitude={point.longitude}
            draggable={onMoveVia !== undefined}
            onDragEnd={(e) =>
              onMoveVia?.(key, index, { latitude: e.lngLat.lat, longitude: e.lngLat.lng })
            }
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              onMoveVia?.(key, index, null);
            }}
          >
            <span
              title={`Via point ${n + 1}: drag to move, click to remove`}
              className="cursor-grab"
            >
              <ViaNumber n={n + 1} />
            </span>
          </Marker>
        ))}
        {visits.map((v, i) => (
          <Marker key={`visit-${i}`} latitude={v.latitude} longitude={v.longitude}>
            <VisitPin visit={v} />
          </Marker>
        ))}
        {ends.map((p, i) => (
          <Marker key={`end-${i}`} latitude={p.latitude} longitude={p.longitude}>
            <span className="bg-foreground text-background rounded px-1.5 py-0.5 text-xs shadow">
              {p.label || "Spot"}
            </span>
          </Marker>
        ))}
        <PipelineCoordinatesMenu />
      </Map>
    </div>
  );
}

/** A trip stop, as a round pin with its kind's icon and its name on hover. */
function VisitPin({ visit }: { visit: TripVisit }) {
  const Icon = VISIT_ICONS[visit.kind];
  return (
    <span
      title={visit.name || "A trip stop"}
      className="flex size-6 items-center justify-center rounded-full border-2 border-amber-500 bg-white text-amber-600 shadow"
    >
      <Icon className="size-3.5" aria-hidden />
    </span>
  );
}

function PhotoDot({ n, highlighted }: { n: number; highlighted: boolean }) {
  return (
    <span
      className={cn(
        "flex size-6 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-[11px] font-semibold text-white shadow",
        highlighted && "scale-125 bg-orange-500",
      )}
    >
      {n}
    </span>
  );
}
