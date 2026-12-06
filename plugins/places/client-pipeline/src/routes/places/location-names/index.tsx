import { createFileRoute } from "@tanstack/react-router";
import { LocationNamesCard } from "#routes/places/location-names/-components/LocationNamesCard";
import { placesPageCrumbs } from "#utils/places-crumbs";
import { CardPage } from "@servenup/client-pipeline/src/components/update-data/card-page";

export const Route = createFileRoute("/places/location-names/")({
  component: LocationNamesPage,
  staticData: { crumbs: placesPageCrumbs("Location Names") },
});

/** The Location Names page, under Places in the sidebar. */
function LocationNamesPage() {
  return (
    <CardPage
      title="Location Names"
      description="Writes each country, state and city by the name that wins over its other names, in every photo and place file."
    >
      <LocationNamesCard />
    </CardPage>
  );
}
