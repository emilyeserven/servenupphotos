import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GraphTabs } from "#routes/graph/-components/GraphTabs";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: GraphTabs,
  args: {
    config: storyGraph(),
    onChange: fn(),
    onPreset: fn(),
    photos: storyGraphPhotos,
    list: storyGraphPhotos,
  },
  parameters: { route: { path: "/graph/" } },
} satisfies Meta<typeof GraphTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The tabs over the graph: presets, the graph's settings and the filters. */
export const Default: Story = {};
