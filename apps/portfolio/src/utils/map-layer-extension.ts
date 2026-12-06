import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { MapDisplay } from "#utils/map-display";
import type { PlacedPhoto } from "#utils/map-photos";

/** What a plugin's map layer options are given: the map's display options, and how to change them. */
export interface MapDisplayProps {
  display: MapDisplay;
  onDisplayChange: (change: Partial<MapDisplay>) => void;
}

/** What each part of a plugin's map layer is given: the photos the map draws and its display options. */
export interface MapLayerProps extends MapDisplayProps {
  /** The photos the map's filters leave, which it draws. */
  photos: PlacedPhoto[];
}

/** What a plugin's rows in the map's key are given. */
export interface MapLayerLegendProps extends MapLayerProps {
  /** Whether the map is in dark mode, for the samples' colors. */
  dark: boolean;
  /** The labels the key already lists, such as "Area" for a shaded place, so the plugin leaves them out. */
  listed: ReadonlySet<string>;
}

/** A tab a plugin adds to the map's **Places** menu, such as Trips' **Trip** tab. */
export interface MapPlacesTab {
  key: string;
  label: string;
  Icon: LucideIcon;
  /** The tab's line under its label, such as "All trips shown". */
  text: (display: MapDisplay) => string;
  /** Whether the tab has a choice set, which marks it. */
  set: (display: MapDisplay) => boolean;
  /** The tab's contents. */
  Panel: ComponentType<MapLayerProps>;
}

/**
 * What a plugin draws on the portfolio's map besides photos (`PortfolioPluginManifest.mapLayer`),
 * such as Trips' trip lines: a layer under the markers, with its rows in the key, its options in the
 * display options and a tab in the **Places** menu. While the plugin is off the map draws none of it.
 */
export interface MapLayerExtension {
  /** Drawn under the markers. */
  Layer: ComponentType<MapLayerProps>;
  /** Its rows in the key, drawn as their own group after the markers'; nothing when it draws none. */
  Legend?: ComponentType<MapLayerLegendProps>;
  /** Its checkboxes in the map's display options. */
  Options?: ComponentType<MapDisplayProps>;
  /** The display options it keeps when they're reset, such as the Trips hidden in its Places tab. */
  keptOnReset?: (display: MapDisplay) => Partial<MapDisplay>;
  /** A tab in the **Places** menu. */
  placesTab?: MapPlacesTab;
}
