import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SpotlightPresets } from "#routes/graph/-components/SpotlightPresets";
import { storyGraph } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: SpotlightPresets,
  args: { config: storyGraph(), onPick: fn() },
} satisfies Meta<typeof SpotlightPresets>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The presets in the spotlight, as buttons over the graph. */
export const Default: Story = {};
