import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { FileRoutesByTo } from "#routeTree.gen";
import type { AlbumsExtension } from "#utils/albums-extension";
import type { MapExtension } from "#utils/map-extension";
import type { MapLayerExtension } from "#utils/map-layer-extension";
import type { PhotoViewerExtension } from "#utils/photo-viewer-extension";
import type { PropsOf } from "#utils/slot-props";
import type { SlotId } from "#utils/slots.gen";
import type { TimelineExtension } from "#utils/timeline-extension";
import type { AlbumLayout } from "@servenup/shared/utils/album-layouts";
import type { AlbumPicker } from "@servenup/shared/utils/album-pickers";
import type { MetaGroup } from "@servenup/shared/utils/metadata-groups";

/**
 * A page a plugin adds to the site menu, listed with the lesser views (Albums, Tags, …) under the
 * big tiles. The homepage leaves it out.
 */
export interface PluginView {
  /** The plugin's page, under `/<plugin ID>` or a path it claims. */
  to: keyof FileRoutesByTo;
  label: string;
  /** One sentence on what the page shows. */
  description: string;
  icon: LucideIcon;
  /** False while the page has nothing to show, such as a bio with no text or photos; the menu then leaves it out. */
  hasContent: boolean;
  /**
   * True for a main view, such as the Maps plugin's Map: a big icon tile in the site menu and on
   * the homepage, rather than a lesser view listed under them.
   */
  main?: boolean;
  /**
   * Where a main view's tile sits among the big tiles, lowest first: Map 10, Timeline 20, Color 30
   * and Grid 40, so the Timeline plugin's sits between the Map and Color. Left out, it comes first.
   */
  order?: number;
  /**
   * True for a view with the portfolio's filters, such as the Timeline plugin's: the site menu's
   * link to it carries the filters from the page it's on and the view's settings as it was last
   * left, as it does for the portfolio's own views, rather than opening it with no filters.
   */
  carriesFilters?: boolean;
  /** True for a view with a text search box, such as the Timeline: the site menu's link carries the search to it. */
  searchBox?: boolean;
}

/** Where the homepage puts the showing photo's name, or "off" to leave it out. */
export type PhotoNamePlace = "bottom-left" | "bottom-center" | "bottom-right" | "top-left" | "off";

/** Which side of the homepage the site's name and tiles line up on. */
export type HomepageAlign = "left" | "center" | "right";

/** Where the homepage puts its feature tiles: right under the site's name, or along the top or bottom of the screen. */
export type TilesPlace = "under-title" | "top" | "bottom";

/** How the site's owner laid the homepage out; each part left out keeps the usual place. */
export interface HomepageLook {
  /** Where the showing photo's name goes; the bottom left when left out. */
  photoName?: PhotoNamePlace;
  /** Which side the site's name and tiles line up on; the center when left out. */
  align?: HomepageAlign;
  /** Where the feature tiles go; under the site's name when left out. */
  tiles?: TilesPlace;
}

/** The site's logo: a picture the homepage shows in place of the site's name. */
export interface SiteLogo {
  /** The picture's link. */
  url: string;
  /** Its size in pixels, so the page keeps its room before it loads. */
  width: number;
  height: number;
}

/** What the site's owner picked for the whole site beyond its colors: its name, logo and homepage layout. */
export interface SiteLook {
  /** The site's name, on the homepage and in the link back to it; the portfolio's own when left out. */
  name?: string;
  /** The logo the homepage shows in place of the name, which becomes its alt text. */
  logo?: SiteLogo;
  homepage?: HomepageLook;
}

/**
 * What a plugin's portfolio part (`plugins/<id>/portfolio/src/index.ts`) adds to the portfolio:
 * its ID, the pages it lists in the site menu and what it adds to the portfolio's slots, the map, the photo viewer, the albums, the Albums page and the Timeline. Its pages themselves are file routes in its
 * `src/routes/<id>/` (or under a path it claims in its package.json's `claimedPaths`), merged into the portfolio's route tree by `vite.config.ts`
 * (docs/plugin-architecture.md).
 */
export interface PortfolioPluginManifest {
  /** The plugin's folder name under plugins/, such as "bio". */
  id: string;
  /** The pages it lists in the site menu. */
  views?: PluginView[];
  /**
   * The pages of the views the site's owner made main, in order, such as `["/grid", "/albums"]`:
   * every plugin's views are placed by this list instead of by their own `main` and `order`, and a
   * view not on it is a lesser one. Left out, each view's plugin decides.
   */
  mainViews?: readonly string[];
  /**
   * The site's name, logo and homepage layout as its owner picked them, such as the Appearance
   * plugin's. Left out, the site keeps its own name and the usual homepage.
   */
  siteLook?: SiteLook;
  /**
   * The components the plugin adds to each slot, in order. A slot is a place in the portfolio's
   * pages marked `<Slot id="…" />`; `SlotId` lists them all, and `SlotProps` what each passes.
   */
  slots?: { [K in SlotId]?: ComponentType<PropsOf<K>>[] };
  /**
   * The albums whose photos it picks, such as Smart Albums', which every view, filter and count
   * sees the photos in; those albums have no covers or layout of their own.
   */
  albumPicker?: AlbumPicker;
  /**
   * The albums' covers and layouts, such as Album Layouts' own: the Albums page shows an album's
   * covers, and its page its rows. With none, each album shows its first 5 photos and its photos
   * one after another.
   */
  albumLayouts?: AlbumLayout[];
  /** The metadata groups the Grid's filters and Numbers list, such as Metadata Groups' own. */
  metaGroups?: MetaGroup[];
  /** Its section on the Albums page after the albums, such as Trips' Trip pages, with its photos. */
  albums?: AlbumsExtension;
  /**
   * What it adds to the Timeline plugin's page, such as Trips' names beside a Trip's days and its
   * route sketches; nothing is drawn while the Timeline plugin is off.
   */
  timeline?: TimelineExtension;
  /** The groups of photos it keeps together on the map, with their marker and key row. */
  map?: MapExtension;
  /** What it draws on the map besides photos, such as Trips' lines, with its key rows and options. */
  mapLayer?: MapLayerExtension;
  /** What a double tap on the photo and its keys do in the photo viewer, such as a like. */
  photoViewer?: PhotoViewerExtension;
  /**
   * True for the plugin that lets visitors choose how place, city and country names are written
   * (Localizations' Script display). With no plugin saying so, every name shows in English.
   */
  scriptDisplay?: boolean;
}
