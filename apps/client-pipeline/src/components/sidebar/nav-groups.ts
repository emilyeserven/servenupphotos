import {
  ActivityIcon,
  BookImageIcon,
  RouteIcon,
  CameraIcon,
  DatabaseIcon,
  HistoryIcon,
  ImageIcon,
  LanguagesIcon,
  LayoutGridIcon,
  LightbulbIcon,
  ListTreeIcon,
  type LucideIcon,
  MapPinIcon,
  MapPinnedIcon,
  MessageSquareQuoteIcon,
  MessageSquareTextIcon,
  PaletteIcon,
  PlaneIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScalingIcon,
  ScanTextIcon,
  SettingsIcon,
  ShapesIcon,
  SignpostIcon,
  SparklesIcon,
  TagIcon,
  TagsIcon,
} from "lucide-react";
import {
  tagTools,
  type UpdateDataSection,
  updateDataSections,
} from "#components/update-data/sections";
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

/** The Update Data subpages as its sidebar submenu lists them. */
function updateDataPages(sections: readonly UpdateDataSection[]): NavPage[] {
  return sections.map((section) => ({
    title: section.title,
    url: "/update-data/$section" as const,
    section: section.slug,
    icon: section.icon,
  }));
}

/**
 * The sidebar's sections with Update Data's submenu listing `sections`, the pipeline's own
 * subpages and the switched-on plugins' (`useNavGroups`).
 */
export function withUpdateDataSections(
  groups: readonly NavGroup[],
  sections: readonly UpdateDataSection[],
): NavGroup[] {
  return groups.map((group) => ({
    ...group,
    items: group.items.map((page) =>
      page.url === "/update-data" ? { ...page, children: updateDataPages(sections) } : page,
    ),
  }));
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
    items: [{ title: "Photos in Flight", url: "/in-flight", icon: PlaneIcon }],
  },
  {
    title: "Organize",
    items: [
      {
        title: "Albums",
        url: "/albums",
        icon: BookImageIcon,
        children: [{ title: "Album Suggestions", url: "/album-suggestions", icon: LightbulbIcon }],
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
    ],
  },
  {
    title: "Publish",
    items: [
      { title: "Captions", url: "/caption-templates", icon: MessageSquareTextIcon },
      {
        title: "Prompts",
        url: "/prompts",
        icon: MessageSquareQuoteIcon,
        children: [
          { title: "Describe my style", url: "/prompts/describe-style", icon: PaletteIcon },
        ],
      },
      { title: "Site Spotlight", url: "/site-spotlight", icon: SparklesIcon },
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
        children: updateDataPages(updateDataSections),
      },
      {
        // The camera and lens pages; Gear opens Custom Lenses. Camera Overrides and Metadata Groups
        // are their plugins' own entries in this section.
        title: "Gear",
        url: "/custom-lenses",
        icon: CameraIcon,
      },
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
export function navTrail(
  pathname: string,
  groups: readonly NavGroup[] = navGroups,
): NavTrail | undefined {
  for (const group of groups) {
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
