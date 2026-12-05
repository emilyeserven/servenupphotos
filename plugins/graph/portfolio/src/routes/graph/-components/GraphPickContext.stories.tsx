import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarGraph } from "#routes/graph/-components/GraphChart";
import { GraphPickContext } from "#routes/graph/-components/GraphPickContext";
import { graphData } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const graph = graphData(storyGraphPhotos, storyGraph({ split: "" }));

const meta = {
  component: BarGraph,
  args: { graph, measure: "count", stacked: false },
  decorators: [
    (Story) => (
      <GraphPickContext.Provider
        value={{ pick: { x: graph.data[0]?.label ?? "" }, onPick: () => {} }}
      >
        <div className="h-96 w-full">
          <Story />
        </div>
      </GraphPickContext.Provider>
    ),
  ],
} satisfies Meta<typeof BarGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A bar graph with its first bar picked, the others faded. */
export const Picked: Story = {};
