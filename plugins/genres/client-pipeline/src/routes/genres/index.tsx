import { createFileRoute } from "@tanstack/react-router";
import { GroupPage } from "@servenup/client-pipeline/src/components/organize-page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/genres/")({
  component: GenresPage,
  staticData: { crumbs: fixedCrumbs("Organize", "Genres") },
});

/** The Genres page: the New genre form, then every genre. */
function GenresPage() {
  return <GroupPage kind="genres" />;
}
