import { createFileRoute } from "@tanstack/react-router";
import { GearPicturesPage } from "#routes/gear-photos/-components/GearPicturesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/gear-photos/")({
  component: GearPicturesPage,
  staticData: { crumbs: fixedCrumbs("Configuration", "Gear Pictures") },
});
