import { createFileRoute } from "@tanstack/react-router";
import { PhotoSetsPage } from "#routes/photo-sets/-components/PhotoSetsPage";
import {
  type GridFilters,
  parseGridFilters,
} from "@servenup/client-pipeline/src/components/gallery/grid-filters";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The Photo Sets page's search: the set open, and the drawer's portfolio Grid filters. */
type PhotoSetsSearch = GridFilters & {
  /** The ID of the set open; the first one when left out. */
  set?: string;
};

export const Route = createFileRoute("/photo-sets/")({
  component: PhotoSetsPage,
  staticData: { wide: true, crumbs: fixedCrumbs("Organize", "Photo Sets") },
  validateSearch: (search: Record<string, unknown>): PhotoSetsSearch => ({
    ...parseGridFilters(search),
    set: typeof search.set === "string" && search.set ? search.set : undefined,
  }),
});
