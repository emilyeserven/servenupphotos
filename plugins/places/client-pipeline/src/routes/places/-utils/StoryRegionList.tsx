import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useRegionList } from "#routes/places/-components/PlacesPage";
import type { RegionListData } from "#routes/places/-components/RegionList";
import { type PlacesResponse, placesQuery } from "@servenup/client-pipeline/src/queries/places";

// Reads the Places list for the pipeline's Storybook stories (docs/storybook.md) of the parts of
// the Places page that take it, such as the region editor.

/** The Places list made from the read place files. */
function RegionListOf({
  data,
  children,
}: {
  data: PlacesResponse;
  children: (list: RegionListData) => ReactNode;
}) {
  return children(useRegionList(data));
}

/** Draws `children` with the Places page's list, once the place files are read. */
export function StoryRegionList({ children }: { children: (list: RegionListData) => ReactNode }) {
  const { data } = useQuery(placesQuery);
  return data ? <RegionListOf data={data}>{children}</RegionListOf> : null;
}
