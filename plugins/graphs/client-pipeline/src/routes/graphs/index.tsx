import { createFileRoute } from "@tanstack/react-router";
import { GraphPresetsPage } from "#routes/graphs/-components/GraphPresetsPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/graphs/")({
  component: GraphPresetsPage,
  staticData: { crumbs: fixedCrumbs("Publish", "Graph Presets") },
});
