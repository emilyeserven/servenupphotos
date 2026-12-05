import type { Meta, StoryObj } from "@storybook/react-vite";
import { PresetSettings } from "#routes/graph/-components/PresetSettings";
import { storyGraph } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: PresetSettings,
  args: { name: "Seasons by year", config: storyGraph() },
} satisfies Meta<typeof PresetSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A preset's name and its graph's settings, in words. */
export const Default: Story = {};
