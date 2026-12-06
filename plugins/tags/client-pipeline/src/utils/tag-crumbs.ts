import type { Crumb } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The breadcrumbs every Tags page starts with: Organize, then Tags, which links to the Tags page. */
export function tagsCrumbs(...after: Crumb[]): Crumb[] {
  return [{ title: "Organize" }, { title: "Tags", link: { to: "/tags" } }, ...after];
}
