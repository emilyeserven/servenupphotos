import type { Meta, StoryObj } from "@storybook/react-vite";
import { PieGraph } from "#routes/graph/-components/GraphChart";
import { graphData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

// PieParts has the pie's labels and its tooltip that follows the cursor, which only a pie draws.

const meta = {
  component: PieGraph,
  args: {
    graph: graphData(storyGraphPhotos, storyGraph({ type: "pie", x: "season", split: "" })),
    measure: "percent",
  },
  decorators: [
    (Story) => (
      <div className="h-96 w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PieGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A pie's slices, each named with its share around it. */
export const SliceLabels: Story = {};
