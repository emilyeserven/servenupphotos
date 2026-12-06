import { createFileRoute } from "@tanstack/react-router";
import { LocalizationsPage } from "#routes/localizations/-components/LocalizationsPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/localizations/")({
  component: LocalizationsPage,
  staticData: { crumbs: fixedCrumbs("Organize", "Localizations") },
});
