import type {
  Crumb,
  RouteCrumbs,
} from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The breadcrumbs every Places page starts with: Organize, then Places, which links to the Places page. */
function placesCrumbs(...after: Crumb[]): Crumb[] {
  return [{ title: "Organize" }, { title: "Places", link: { to: "/places" } }, ...after];
}

/** The breadcrumbs of a page under Places, such as Organize › Places › Bulk Places. */
export function placesPageCrumbs(title: string): RouteCrumbs {
  return ({ children }) => children(placesCrumbs({ title }));
}
