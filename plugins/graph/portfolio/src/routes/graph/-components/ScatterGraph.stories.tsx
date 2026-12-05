import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScatterGraph } from "#routes/graph/-components/ScatterGraph";
import { scatterData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: ScatterGraph,
  args: {
    data: scatterData(storyGraphPhotos, storyGraph({ type: "scatter", x: "year", y: "season" })),
    xName: "Year",
    yName: "Season",
    measure: "count",
  },
  decorators: [
    (Story) => (
      <div className="h-96 w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScatterGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos of each season each year, as dots sized by their count. */
export const Default: Story = {};
