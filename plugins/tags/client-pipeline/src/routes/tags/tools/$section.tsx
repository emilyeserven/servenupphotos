import { createFileRoute } from "@tanstack/react-router";
import { TagToolPage } from "#routes/tags/tools/-components/TagToolPage";
import { tagsCrumbs } from "#utils/tag-crumbs";
import { tagTools } from "#utils/tag-tools";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** A tag tool's breadcrumbs: Organize › Tags, then the tool's title. */
const ToolCrumbs: RouteCrumbs = ({ children }) => {
  const { section } = Route.useParams();
  const title = tagTools.find((t) => t.slug === section)?.title ?? section;
  return children(tagsCrumbs({ title }));
};

export const Route = createFileRoute("/tags/tools/$section")({
  component: TagToolRoute,
  staticData: { crumbs: ToolCrumbs },
});

/** One tag tool, such as Bulk tagging, listed under Tools in the Tags submenu. */
function TagToolRoute() {
  const { section } = Route.useParams();
  return <TagToolPage slug={section} />;
}
