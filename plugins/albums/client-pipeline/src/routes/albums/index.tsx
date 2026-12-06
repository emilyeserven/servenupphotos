import { createFileRoute } from "@tanstack/react-router";
import { GroupPage } from "@servenup/client-pipeline/src/components/organize-page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/albums/")({
  component: AlbumsPage,
  staticData: { crumbs: fixedCrumbs("Organize", "Albums") },
});

/** The Albums page: the New album form, then every album as a tree. */
function AlbumsPage() {
  return <GroupPage kind="albums" />;
}
