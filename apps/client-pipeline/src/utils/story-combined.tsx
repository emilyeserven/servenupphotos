import type { ReactNode } from "react";
import type { CombinedData } from "#queries/photos";
import { useCombinedData } from "#stores/combined-data";

// Reads the combined lists for the pipeline's Storybook stories (docs/storybook.md) of the parts
// that take them, such as the caption template editor.

/** Draws `children` with ALLPHOTOS.json and the other combined lists, once they're read. */
export function StoryCombinedData({ children }: { children: (data: CombinedData) => ReactNode }) {
  const { data } = useCombinedData();
  return data ? children(data) : null;
}
