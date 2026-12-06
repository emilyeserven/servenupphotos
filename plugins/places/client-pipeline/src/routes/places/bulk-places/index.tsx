import { createFileRoute } from "@tanstack/react-router";
import { BulkPlacesCard } from "#routes/places/bulk-places/-components/BulkPlacesCard";
import { placesPageCrumbs } from "#utils/places-crumbs";
import { CardPage } from "@servenup/client-pipeline/src/components/update-data/card-page";

export const Route = createFileRoute("/places/bulk-places/")({
  component: BulkPlacesPage,
  staticData: { crumbs: placesPageCrumbs("Bulk Places") },
});

/** The Bulk Places page, under Places in the sidebar. */
function BulkPlacesPage() {
  return (
    <CardPage
      title="Bulk Places"
      description="Asks an LLM where photos without places were taken, then reviews each place before it's saved."
    >
      <BulkPlacesCard />
    </CardPage>
  );
}
