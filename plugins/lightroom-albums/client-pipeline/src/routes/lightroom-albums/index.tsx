import { createFileRoute } from "@tanstack/react-router";
import { LightroomAlbumsPage } from "#routes/lightroom-albums/-components/LightroomAlbumsPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/lightroom-albums/")({
  component: LightroomAlbumsPage,
  staticData: { crumbs: fixedCrumbs("Pipeline", "Lightroom Albums") },
});
