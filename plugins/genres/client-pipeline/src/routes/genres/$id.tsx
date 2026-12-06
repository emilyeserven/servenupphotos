import { createFileRoute, useParams } from "@tanstack/react-router";
import { genresCrumbs } from "#utils/genre-crumbs";
import { GroupDetailPage } from "@servenup/client-pipeline/src/components/group-detail";
import {
  type RouteCrumbs,
  useGroupCrumbs,
} from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** A genre's breadcrumbs: Organize › Genres, the genres it's under, each a link, then its own name. */
const GenreCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/genres/$id" });
  return children(genresCrumbs(...useGroupCrumbs("genres", id)));
};

export const Route = createFileRoute("/genres/$id")({
  component: GenreDetailPage,
  staticData: { wide: true, crumbs: GenreCrumbs },
});

/** One genre's page: its file, where it sits, its parent genre and its photos. */
function GenreDetailPage() {
  const { id } = Route.useParams();
  return <GroupDetailPage kind="genres" id={id} />;
}
