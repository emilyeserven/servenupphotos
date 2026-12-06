import { createFileRoute, redirect } from "@tanstack/react-router";
import { parseTableSearch } from "#utils/table-search";
import { parseShownPhoto } from "@servenup/portfolio/src/utils/shown-photo";
import { parseCameraFilters } from "@servenup/shared/utils/camera-filters";
import { parseFilters } from "@servenup/shared/utils/photo-filters";

// The Table is a view on the Grid page now; older links go there, keeping their sort, columns,
// filters and open photo.
export const Route = createFileRoute("/table")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/grid", search: gridSearchOf(search) });
  },
});

/** An older Table link's search as the Grid's, its `?sort=` column becoming `?column=`. */
function gridSearchOf(search: Record<string, unknown>) {
  return {
    view: "table" as const,
    ...parseTableSearch(search, "sort"),
    ...parseFilters(search),
    ...parseCameraFilters(search),
    ...parseShownPhoto(search),
  };
}
