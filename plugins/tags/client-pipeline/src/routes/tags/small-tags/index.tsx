import { createFileRoute } from "@tanstack/react-router";
import { SmallTagsPage } from "#routes/tags/small-tags/-components/SmallTagsPage";
import { tagsCrumbs } from "#utils/tag-crumbs";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** Organize › Tags › Small Tags. */
const SmallTagsCrumbs: RouteCrumbs = ({ children }) =>
  children(tagsCrumbs({ title: "Small Tags" }));

export const Route = createFileRoute("/tags/small-tags/")({
  component: SmallTagsPage,
  staticData: { crumbs: SmallTagsCrumbs },
});
