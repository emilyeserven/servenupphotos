import { createFileRoute } from "@tanstack/react-router";
import { TripPage } from "#components/trips/TripPage";
import { TripCrumbs } from "#components/TripsCrumbs";

export const Route = createFileRoute("/trips/trip/$id")({
  component: TripRoute,
  staticData: { wide: true, crumbs: TripCrumbs },
});

function TripRoute() {
  const { id } = Route.useParams();
  return <TripPage id={id} />;
}
