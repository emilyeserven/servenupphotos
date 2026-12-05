import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PresetTiles } from "#routes/graph/-components/PresetTiles";
import { builtInPresets } from "@servenup/graph-shared/src/utils/graph-presets";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: PresetTiles,
  args: {
    presets: builtInPresets().slice(0, 6),
    config: storyGraph(),
    list: storyGraphPhotos,
    onPick: fn(),
    onPoint: fn(),
  },
} satisfies Meta<typeof PresetTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Six of the site's presets, each a thumbnail of its graph. */
export const Default: Story = {};
