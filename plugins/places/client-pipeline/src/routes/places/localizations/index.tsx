import { createFileRoute } from "@tanstack/react-router";
import { LocalizationsPage } from "#routes/places/localizations/-components/LocalizationsPage";
import { placesPageCrumbs } from "#utils/places-crumbs";

export const Route = createFileRoute("/places/localizations/")({
  component: LocalizationsPage,
  staticData: { crumbs: placesPageCrumbs("Localizations") },
});
