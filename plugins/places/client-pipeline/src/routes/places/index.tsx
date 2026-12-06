import { createFileRoute } from "@tanstack/react-router";
import { PlacesPage } from "#routes/places/-components/PlacesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The Places page's search: `edit`, the row Quick Edit opens, such as `city/seoul` or `place/<id>`. */
interface PlacesSearch {
  edit?: string;
}

export const Route = createFileRoute("/places/")({
  validateSearch: (search: Record<string, unknown>): PlacesSearch =>
    typeof search.edit === "string" && search.edit !== "" ? { edit: search.edit } : {},
  component: PlacesPage,
  staticData: { crumbs: fixedCrumbs("Organize", "Places") },
});
