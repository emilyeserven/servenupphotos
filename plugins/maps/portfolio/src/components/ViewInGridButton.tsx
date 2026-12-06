import { Grid3x3 } from "lucide-react";
import { gridOn } from "@servenup/portfolio/src/components/grid-link";
import { PluginLink } from "@servenup/portfolio/src/components/plugin-link";
import { rememberedViewOptions } from "@servenup/portfolio/src/utils/view-options";
import type { PhotoFilters } from "@servenup/shared/utils/photo-filters";
import { cn } from "@servenup/shared/utils/utils";

/**
 * A **View in grid** button that opens the Grid on the filters given, such as the ones showing the
 * photos the map has in view; it can't be pressed without them.
 * Nothing while the Grid plugin is off.
 */
export function ViewInGridButton({ filters }: { filters: PhotoFilters | null }) {
  if (!gridOn) return null;
  return (
    <PluginLink
      to="/grid"
      search={() => ({ ...rememberedViewOptions("/grid"), ...filters })}
      disabled={!filters}
      title={filters ? "See the photos in view in the Grid" : "No photos in view"}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md border bg-background px-2.5 text-sm text-foreground shadow-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring dark:border-input",
        !filters && "pointer-events-none opacity-50",
      )}
    >
      <Grid3x3 className="size-4 text-muted-foreground" aria-hidden />
      {/* Just the icon on phones, so the map's controls fit on one row. */}
      <span className="max-md:sr-only">View in grid</span>
    </PluginLink>
  );
}
