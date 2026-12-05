import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AxisLabels } from "#routes/graph/-components/AxisLabels";
import { storyGraph } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: AxisLabels,
  args: {
    config: storyGraph(),
    onChange: fn(),
    children: <div className="bg-muted h-48 rounded-md" />,
  },
} satisfies Meta<typeof AxisLabels>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The axes' names around a graph, each a dropdown to change it. */
export const Default: Story = {};
