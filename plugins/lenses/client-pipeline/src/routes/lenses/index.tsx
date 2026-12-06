import { createFileRoute } from "@tanstack/react-router";
import { CustomLensesPage } from "#routes/lenses/-components/CustomLensesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/lenses/")({
  staticData: { crumbs: fixedCrumbs("Configuration", "Custom Lenses") },
  component: CustomLensesPage,
});
