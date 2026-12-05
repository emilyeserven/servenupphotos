import { createFileRoute } from "@tanstack/react-router";
import { CustomLensesPage } from "#components/custom-lenses/page";

export const Route = createFileRoute("/custom-lenses")({
  component: CustomLensesPage,
});
