import type { ComponentType } from "react";
import type { MapDisplay } from "#utils/map-display";
import type { MapPhotoGroup, PlacedGroup } from "#utils/map-groups";
import type { PlacedPhoto } from "#utils/map-photos";

/** A plugin's group as the map draws it: the photos of it the filters leave, and where. */
export type MapGroup = PlacedGroup<PlacedPhoto>;

/** What a plugin's group marker is given. */
export interface MapGroupMarkerProps {
  group: MapGroup;
  display: MapDisplay;
  /** Opens the group's photos in a grid titled with its name. */
  onOpen: () => void;
}

/** A row a plugin adds to the map's key, listed while one of its groups is drawn. */
export interface MapLegendRow {
  /** What the row's sample is, such as "Photo Set". */
  label: string;
  /** The row's sample of the marker, drawn small on a gray tile. */
  Symbol: ComponentType;
  /** More help behind the row's (?), when it needs any. */
  Help?: ComponentType;
}

/**
 * What a plugin adds to the portfolio's map (`PortfolioPluginManifest.map`): groups of photos it
 * keeps together as one marker at every zoom, the marker it draws for each, and its row in the key.
 * While the plugin is off, its groups' photos are drawn like any other.
 */
export interface MapExtension {
  /** Its groups, in order; a photo in more than one goes with the first. */
  groups: MapPhotoGroup[];
  /**
   * Draws one group's marker. The map places it at the middle of the group's photos and spaces it
   * from the markers around it.
   */
  Marker: ComponentType<MapGroupMarkerProps>;
  legend: MapLegendRow;
}
