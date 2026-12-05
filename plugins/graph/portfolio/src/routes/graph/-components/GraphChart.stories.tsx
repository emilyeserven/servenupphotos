import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarGraph, LineGraph, PieGraph } from "#routes/graph/-components/GraphChart";
import { graphData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const bars = graphData(storyGraphPhotos, storyGraph());

const meta = {
  component: BarGraph,
  args: { graph: bars, measure: "count", stacked: true },
  decorators: [
    (Story) => (
      <div className="h-96 w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BarGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos each year, stacked by season. */
export const Bar: Story = {};

/** The photos each year as a line per season. */
export const Line: Story = { render: (args) => <LineGraph {...args} /> };

/** The cameras as a pie. */
export const Pie: Story = {
  args: { graph: graphData(storyGraphPhotos, storyGraph({ type: "pie", x: "camera", split: "" })) },
  render: (args) => <PieGraph {...args} />,
};
