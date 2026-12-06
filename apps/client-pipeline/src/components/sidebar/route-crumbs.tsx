import { useQuery } from "@tanstack/react-query";
import { type LinkOptions, useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  type Group,
  type GroupKind,
  groupLabel,
  type OrganizeResponse,
  organizeQuery,
} from "#queries/organize";

/** One breadcrumb after the sidebar's pages, such as an album's name. */
export interface Crumb {
  /** What the breadcrumb says. */
  title: string;
  /** Where it opens; the last breadcrumb, the open page, has none. */
  link?: LinkOptions;
}

/**
 * A route's breadcrumbs after the sidebar's pages. A component rather than a list, since some read
 * the album to name it; it hands its breadcrumbs to `children`, which draws them.
 */
export type RouteCrumbs = (props: { children: (crumbs: Crumb[]) => ReactNode }) => ReactNode;

/** Breadcrumbs that never change, such as Lightroom Albums' "Import". */
export function fixedCrumbs(...titles: string[]): RouteCrumbs {
  const crumbs = titles.map((title) => ({ title }));
  return ({ children }) => children(crumbs);
}

/** An album's breadcrumbs: its parent albums, each a link, then its own name. */
export const AlbumCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/albums/$id" });
  return children(useGroupCrumbs("albums", id));
};

/** A tag's breadcrumb: its name. */
export const TagCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/tags/$id" });
  return children(useGroupCrumbs("tags", id));
};

/** A genre's breadcrumb: its name. */
export const GenreCrumbs: RouteCrumbs = ({ children }) => {
  const { id } = useParams({ from: "/genres/$id" });
  return children(useGroupCrumbs("genres", id));
};

/** Each kind's page for one album, tag or genre. */
const GROUP_PAGES = { albums: "/albums/$id", tags: "/tags/$id", genres: "/genres/$id" } as const;

/** The open album's, tag's or genre's name, after the albums, tags or genres it sits in; its ID until they're read. */
function useGroupCrumbs(kind: GroupKind, id: string): Crumb[] {
  const organize = useQuery(organizeQuery);
  const byId = new Map(groupsOf(organize.data, kind).map((g) => [g.id, g]));
  const group = byId.get(id);
  if (!group) return [{ title: id }];
  const parents = parentChain(group, byId).map((p) => ({
    title: groupLabel(p),
    link: { to: GROUP_PAGES[kind], params: { id: p.id } } as LinkOptions,
  }));
  return [...parents, { title: groupLabel(group) }];
}

function groupsOf(data: OrganizeResponse | undefined, kind: GroupKind): Group[] {
  return data ? data[kind] : [];
}

/** The albums an album sits in (or the tags or genres one is under), outermost first, stopping at a parent that's missing or repeats. */
function parentChain(group: Group, byId: Map<string, Group>, seen = new Set([group.id])): Group[] {
  const parent = byId.get(group.parent ?? "");
  if (!parent || seen.has(parent.id)) return [];
  seen.add(parent.id);
  return [...parentChain(parent, byId, seen), parent];
}
