import type { Meta, StoryObj } from "@storybook/react-vite";
import { GraphTooltip, Swatch } from "#routes/graph/-components/GraphParts";
import { graphData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const graph = graphData(storyGraphPhotos, storyGraph());

const meta = { component: Swatch, args: { color: "#e07a5f" } } satisfies Meta<typeof Swatch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A series' square of color, in a key. */
export const Square: Story = {};

/** A round one, for a line or a slice. */
export const Round: Story = { args: { round: true } };

/** A bar's tooltip, with each season's count. */
export const Tooltip: Story = {
  render: () => (
    <GraphTooltip
      active
      payload={[{ payload: graph.data.at(-1) }]}
      series={graph.series}
      measure="count"
    />
  ),
};
