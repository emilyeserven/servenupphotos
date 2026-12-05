import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SplitPicker } from "#routes/graph/-components/SplitPicker";
import { storyGraph } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: SplitPicker,
  args: { config: storyGraph(), onChange: fn() },
} satisfies Meta<typeof SplitPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The stat that splits each bar, the season chosen. */
export const Default: Story = {};
