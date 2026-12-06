import { createFileRoute, useParams } from "@tanstack/react-router";
import { tagsCrumbs } from "#utils/tag-crumbs";
import { GroupDetailPage } from "@servenup/client-pipeline/src/components/group-detail";
import {
  type RouteCrumbs,
  useGroupCrumbs,
} from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** A tag's breadcrumbs: Organize › Tags, the tags it's under, each a link, then its own name. */
const TagCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/tags/$id" });
  return children(tagsCrumbs(...useGroupCrumbs("tags", id)));
};

export const Route = createFileRoute("/tags/$id")({
  component: TagDetailPage,
  staticData: { wide: true, crumbs: TagCrumbs },
});

/** One tag's page: its file, where it sits, its parent tag and its photos. */
function TagDetailPage() {
  const { id } = Route.useParams();
  return <GroupDetailPage kind="tags" id={id} />;
}
