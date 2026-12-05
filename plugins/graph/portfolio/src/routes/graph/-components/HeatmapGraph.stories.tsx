import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColumnNames, HeatmapGraph } from "#routes/graph/-components/HeatmapGraph";
import { scatterData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const data = scatterData(storyGraphPhotos, storyGraph({ type: "heatmap", x: "year", y: "season" }));

const meta = {
  component: HeatmapGraph,
  args: { data, xName: "Year", yName: "Season", measure: "count" },
} satisfies Meta<typeof HeatmapGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos of each season each year, as shaded cells. */
export const Default: Story = {};

/** Each cell as its share of its year's photos. */
export const Percent: Story = { args: { measure: "percent" } };

/** The names under the columns. */
export const Columns: Story = { render: () => <ColumnNames labels={data.xLabels} /> };
