import {
  ActivityIcon,
  ApertureIcon,
  BookImageIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ChartColumnIcon,
  RouteIcon,
  CameraIcon,
  DatabaseIcon,
  FolderTreeIcon,
  GalleryHorizontalIcon,
  HeartHandshakeIcon,
  HeartIcon,
  HistoryIcon,
  ImageIcon,
  LanguagesIcon,
  LayersIcon,
  LayoutGridIcon,
  LightbulbIcon,
  ListChecksIcon,
  ListTreeIcon,
  type LucideIcon,
  MapPinIcon,
  MapPinnedIcon,
  MessageSquareTextIcon,
  PaletteIcon,
  PlaneIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScaleIcon,
  ScalingIcon,
  ScanTextIcon,
  SettingsIcon,
  ShapesIcon,
  SignpostIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TagIcon,
  TagsIcon,
  UserRoundIcon,
} from "lucide-react";
import { tagTools, updateDataSections } from "#components/update-data/sections";
import type { FileRoutesByTo } from "#routeTree.gen";

/** A page in the sidebar, with the icon it has when collapsed. */
export interface NavPage {
  /** Its name in the sidebar and the breadcrumbs. */
  title: string;
  /** Where it opens; pages under this URL, such as an album's, show as this page. */
  url: keyof FileRoutesByTo;
  /** The subpage a `$section` URL opens, such as `image-names` for `/update-data/$section`. */
  section?: string;
  icon: LucideIcon;
  /**
   * Whether only its own URL highlights it, not the pages under it, as for Print Quality
   * (`/printing`), whose sibling Print Queue is at `/printing/queue`.
   */
  exact?: boolean;
  /** A small header shown above this page in its submenu, starting a group such as Tools under Tags. */
  heading?: string;
  /** Pages listed under it in its submenu, such as Small Tags under Tags. */
  children?: readonly NavPage[];
}

/** One of the sidebar's sections, such as Organize, and its pages. */
export interface NavGroup {
  title: string;
  items: readonly NavPage[];
}

/** Every page in the sidebar, grouped the way the sidebar shows them. */
export const navGroups: readonly NavGroup[] = [
  {
    title: "Images",
    items: [
      {
        title: "Photo",
        url: "/exif",
        icon: ImageIcon,
        children: [{ title: "Alt Text", url: "/alt-text", icon: ScanTextIcon }],
      },
      { title: "Gallery", url: "/gallery", icon: LayoutGridIcon },
      { title: "Re-Edit", url: "/re-edit", icon: RotateCcwIcon },
    ],
  },
  {
    title: "Pipeline",
    items: [
      { title: "Photos in Flight", url: "/in-flight", icon: PlaneIcon },
      {
        title: "Compare",
        url: "/compare",
        icon: ScaleIcon,
        children: [{ title: "Autogroup", url: "/compare/autogroup", icon: SparklesIcon }],
      },
      { title: "Lightroom Albums", url: "/lightroom-albums", icon: FolderTreeIcon },
    ],
  },
  {
    title: "Organize",
    items: [
      {
        title: "Albums",
        url: "/albums",
        icon: BookImageIcon,
        children: [
          { title: "Album Suggestions", url: "/album-suggestions", icon: LightbulbIcon },
          { title: "Shared Likes", url: "/shared-likes", icon: HeartHandshakeIcon },
        ],
      },
      {
        title: "Tags",
        url: "/tags",
        icon: TagsIcon,
        children: [
          { title: "Small Tags", url: "/small-tags", icon: TagIcon },
          // The tag tools, each a page of its own, under a Tools header.
          ...tagTools.map((tool, i) => ({
            title: tool.title,
            url: "/tag-tools/$section" as const,
            section: tool.slug,
            icon: tool.icon,
            heading: i === 0 ? "Tools" : undefined,
          })),
        ],
      },
      {
        title: "Genres",
        url: "/genres",
        icon: ShapesIcon,
        children: [
          { title: "Reorganize Genres", url: "/reorganize-genres", icon: ListTreeIcon },
          { title: "Genre Suggestions", url: "/genre-suggestions", icon: LightbulbIcon },
        ],
      },
      {
        title: "Places",
        url: "/places",
        icon: MapPinIcon,
        children: [
          { title: "Location Names", url: "/location-names", icon: SignpostIcon },
          { title: "Bulk Places", url: "/bulk-places", icon: MapPinnedIcon },
          { title: "Localizations", url: "/localizations", icon: LanguagesIcon },
        ],
      },
      { title: "Trip Lines", url: "/trip-lines", icon: RouteIcon },
      { title: "Photo Sets", url: "/photo-sets", icon: LayersIcon },
      { title: "Related Photos", url: "/related-photos", icon: GalleryHorizontalIcon },
    ],
  },
  {
    title: "Publish",
    items: [
      {
        title: "Instagram",
        url: "/instagram",
        icon: CalendarDaysIcon,
        children: [{ title: "Planned Posts", url: "/instagram-planned", icon: ListChecksIcon }],
      },
      { title: "Captions", url: "/caption-templates", icon: MessageSquareTextIcon },
      { title: "Photo Books", url: "/photo-books", icon: BookOpenIcon },
      {
        title: "Bio",
        url: "/bio",
        icon: UserRoundIcon,
        children: [{ title: "Describe my style", url: "/describe-style", icon: PaletteIcon }],
      },
      { title: "Site Spotlight", url: "/site-spotlight", icon: SparklesIcon },
      { title: "User Likes", url: "/viewer-likes", icon: HeartIcon },
    ],
  },
  {
    title: "Configuration",
    items: [
      {
        title: "Settings",
        url: "/settings",
        icon: SettingsIcon,
        children: [
          { title: "Status", url: "/settings/status", icon: ActivityIcon },
          { title: "Changelog", url: "/changelog", icon: HistoryIcon },
          // The pages about the R2 bucket, under a Storage header.
          { title: "Explore Bucket", url: "/bucket", icon: DatabaseIcon, heading: "Storage" },
          { title: "Manage Sizes", url: "/sizes", icon: ScalingIcon },
        ],
      },
      {
        title: "Update Data",
        url: "/update-data",
        icon: RefreshCwIcon,
        // Its subpages, the same list as its own side navigation.
        children: updateDataSections.map((section) => ({
          title: section.title,
          url: "/update-data/$section" as const,
          section: section.slug,
          icon: section.icon,
        })),
      },
      {
        // The camera and lens pages; Gear itself opens Gear Pictures.
        title: "Gear",
        url: "/gear-pictures",
        icon: CameraIcon,
        children: [
          { title: "Camera Overrides", url: "/camera-overrides", icon: SlidersHorizontalIcon },
          { title: "Metadata Groups", url: "/metadata-groups", icon: ApertureIcon },
        ],
      },
      { title: "Graph Presets", url: "/graph-presets", icon: ChartColumnIcon },
    ],
  },
];

/** The path a sidebar page opens, with its `$section` filled in. */
export function pagePath(page: NavPage): string {
  return page.section ? page.url.replace("$section", page.section) : page.url;
}

/** Whether the open page is this sidebar page or one under it, such as an Update Data subpage. */
function isUnder(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(`${url}/`);
}

/** Whether the open page is this sidebar page, or one under it unless it's `exact`. */
export function opens(pathname: string, page: NavPage): boolean {
  const path = pagePath(page);
  return page.exact ? pathname.replace(/\/$/, "") === path : isUnder(pathname, path);
}

/** Whether the open page is this sidebar page, one under it, or one in its submenu. */
export function isWithin(pathname: string, page: NavPage): boolean {
  return opens(pathname, page) || (page.children ?? []).some((c) => isWithin(pathname, c));
}

/** Where the open page is in the sidebar: its section, and the page with the one in its submenu after it. */
export interface NavTrail {
  group: string;
  /** The sidebar page, and the page in its submenu when the open page is one. */
  pages: NavPage[];
}

/** Where the open page is in the sidebar, for the breadcrumbs; nothing for a page the sidebar doesn't list. */
export function navTrail(pathname: string): NavTrail | undefined {
  for (const group of navGroups) {
    const pages = pageTrail(pathname, group.items);
    if (pages) return { group: group.title, pages };
  }
  return undefined;
}

function pageTrail(pathname: string, pages: readonly NavPage[]): NavPage[] | undefined {
  const page = pages.find((p) => isWithin(pathname, p));
  if (!page) return undefined;
  return [page, ...(pageTrail(pathname, page.children ?? []) ?? [])];
}
