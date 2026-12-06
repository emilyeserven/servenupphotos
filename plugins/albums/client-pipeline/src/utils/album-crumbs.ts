import { useParams } from "@tanstack/react-router";
import {
  type Crumb,
  type RouteCrumbs,
  useGroupCrumbs,
} from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The breadcrumbs every Albums page starts with: Organize, then Albums, which links to the Albums page. */
export function albumsCrumbs(...after: Crumb[]): Crumb[] {
  return [{ title: "Organize" }, { title: "Albums", link: { to: "/albums" } }, ...after];
}

/** An album's breadcrumbs, on each of its tabs: Organize › Albums, the albums it's in, each a link, then its own name. */
export const AlbumCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/albums/$id" });
  return children(albumsCrumbs(...useGroupCrumbs("albums", id)));
};
