import type { Meta, StoryObj } from "@storybook/react-vite";
import { GraphTable, ScatterTable } from "#routes/graph/-components/GraphTable";
import { graphData, scatterData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: GraphTable,
  args: { graph: graphData(storyGraphPhotos, storyGraph()), measure: "count", xName: "Year" },
} satisfies Meta<typeof GraphTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The bar graph's numbers as a table, a column per season. */
export const Default: Story = {};

/** A scatterplot's numbers. */
export const Scatter: Story = {
  render: () => (
    <ScatterTable
      data={scatterData(storyGraphPhotos, storyGraph({ type: "scatter" }))}
      xName="Year"
      yName="Season"
      measure="count"
    />
  ),
};
