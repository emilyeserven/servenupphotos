import { createFileRoute } from "@tanstack/react-router";
import { MetadataGroupsPage } from "#routes/metadata-groups/-components/MetadataGroupsPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/metadata-groups/")({
  staticData: { crumbs: fixedCrumbs("Configuration", "Metadata Groups") },
  component: MetadataGroupsPage,
});
