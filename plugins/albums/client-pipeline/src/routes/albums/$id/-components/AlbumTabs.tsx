import { Link } from "@tanstack/react-router";
import { useSlotFilled } from "@servenup/client-pipeline/src/components/slot";
import { tabsListVariants } from "@servenup/client-pipeline/src/components/ui/tabs";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

/** An album page's tabs, each its own address: Photos opens at the album's own. */
const TABS = [
  { label: "Photos", to: "/albums/$id" },
  { label: "Info", to: "/albums/$id/info" },
  { label: "Layout", to: "/albums/$id/layout" },
] as const;

/**
 * The links between an album's Photos, Info and Layout tabs, the open one marked. The Layout tab is
 * the Album Layouts plugin's, so it's left out while that plugin is off.
 */
export function AlbumTabs({ id }: { id: string }) {
  const layouts = useSlotFilled("album-page.layout");
  const tabs = layouts ? TABS : TABS.filter((tab) => tab.label !== "Layout");
  return (
    <nav aria-label="Album tabs" className={cn(tabsListVariants(), "self-start")}>
      {tabs.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          params={{ id }}
          activeOptions={{ exact: true, includeSearch: false }}
          className="text-foreground/60 hover:text-foreground data-[status=active]:bg-background data-[status=active]:text-foreground dark:data-[status=active]:border-input dark:data-[status=active]:bg-input/30 inline-flex h-[calc(100%-1px)] items-center rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap transition-all"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
