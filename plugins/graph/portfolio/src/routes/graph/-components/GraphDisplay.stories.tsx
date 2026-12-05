import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DEFAULT_GRAPH_DISPLAY, GraphDisplayOptions } from "#routes/graph/-components/GraphDisplay";

const meta = {
  component: GraphDisplayOptions,
  args: { display: DEFAULT_GRAPH_DISPLAY, onChange: fn() },
} satisfies Meta<typeof GraphDisplayOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The graph's display options, everything on. */
export const Default: Story = {};
