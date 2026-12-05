import { Map } from "@vis.gl/react-maplibre";
import { setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import type { ReactNode } from "react";
import { MAP_STYLES, useIsDark } from "#utils/map-theme";

setWorkerUrl(maplibreWorkerUrl);

/**
 * A map for a Storybook story of a component that draws on one, such as a marker or a layer, which
 * needs the map around it. It starts over `center` (Kyoto unless given) with the apps' basemap.
 */
export function StoryMap({
  children,
  center = [135.77, 35.01],
  zoom = 11,
  height = 420,
}: {
  children: ReactNode;
  /** Where the map starts, as longitude and latitude. */
  center?: [number, number];
  zoom?: number;
  /** The map's height in pixels. */
  height?: number;
}) {
  const isDark = useIsDark();
  return (
    <div style={{ height }}>
      <Map
        initialViewState={{ longitude: center[0], latitude: center[1], zoom }}
        mapStyle={isDark ? MAP_STYLES.dark : MAP_STYLES.light}
      >
        {children}
      </Map>
    </div>
  );
}
