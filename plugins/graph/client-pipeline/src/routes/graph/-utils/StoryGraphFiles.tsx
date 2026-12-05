import type { ReactNode } from "react";
import { graphPresetFiles } from "#queries/graph-presets";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";
import type { GraphPresetFile } from "@servenup/graph-shared/src/utils/graph-presets";

// The saved graph presets and groups for the Graph plugin's editor stories (docs/storybook.md),
// read from the combined lists.

/**
 * Draws `children` with the saved presets and groups and the first file of `kind`, or no file
 * when `isNew`, for an editor of a new one.
 */
export function StoryGraphFiles(props: {
  kind: GraphPresetFile["kind"];
  isNew: boolean;
  children: (file: GraphPresetFile | undefined, files: GraphPresetFile[]) => ReactNode;
}) {
  const { kind, isNew, children } = props;
  return (
    <StoryCombinedData>
      {(data) => {
        const files = graphPresetFiles(data);
        return children(isNew ? undefined : files.find((file) => file.kind === kind), files);
      }}
    </StoryCombinedData>
  );
}
