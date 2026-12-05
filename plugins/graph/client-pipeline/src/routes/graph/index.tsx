import { createFileRoute } from "@tanstack/react-router";
import { GraphPresetsPage } from "#routes/graph/-components/GraphPresetsPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/graph/")({
  component: GraphPresetsPage,
  staticData: { crumbs: fixedCrumbs("Publish", "Graph Presets") },
});
