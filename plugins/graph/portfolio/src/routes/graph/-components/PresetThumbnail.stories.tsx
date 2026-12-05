import type { Meta, StoryObj } from "@storybook/react-vite";
import { PresetThumbnail } from "#routes/graph/-components/PresetThumbnail";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: PresetThumbnail,
  args: { list: storyGraphPhotos, config: storyGraph() },
} satisfies Meta<typeof PresetThumbnail>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A stacked bar's thumbnail. */
export const Bar: Story = {};

/** A pie's. */
export const Pie: Story = { args: { config: storyGraph({ type: "pie", x: "camera", split: "" }) } };

/** A heatmap's. */
export const Heatmap: Story = { args: { config: storyGraph({ type: "heatmap" }) } };
