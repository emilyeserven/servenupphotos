import { createFileRoute } from "@tanstack/react-router";
import { ViewerLikesPage } from "#routes/likes/-components/LikesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/likes/")({
  component: ViewerLikesPage,
  staticData: { crumbs: fixedCrumbs("Publish", "User Likes") },
});
