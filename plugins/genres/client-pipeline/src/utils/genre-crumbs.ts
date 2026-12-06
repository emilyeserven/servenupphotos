import type { Crumb } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The breadcrumbs every Genres page starts with: Organize, then Genres, which links to the Genres page. */
export function genresCrumbs(...after: Crumb[]): Crumb[] {
  return [{ title: "Organize" }, { title: "Genres", link: { to: "/genres" } }, ...after];
}
