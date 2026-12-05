import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { type OrganizeResponse, organizeQuery } from "#queries/organize";

// Reads every album, tag and genre for the pipeline's Storybook stories (docs/storybook.md) of
// the parts of the Organize pages that take them.

/** Draws `children` with every album, tag and genre, once they're read from the /api fixtures. */
export function StoryOrganize({
  children,
}: {
  children: (organize: OrganizeResponse) => ReactNode;
}) {
  const { data } = useQuery(organizeQuery);
  return data ? children(data) : null;
}
