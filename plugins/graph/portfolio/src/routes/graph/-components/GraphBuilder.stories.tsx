import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GraphBuilder } from "#routes/graph/-components/GraphBuilder";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: GraphBuilder,
  args: {
    photos: storyGraphPhotos,
    kept: storyGraphPhotos,
    config: storyGraph(),
    onConfigChange: fn(),
    wide: false,
    onWideChange: fn(),
  },
  parameters: { route: { path: "/graph/" } },
} satisfies Meta<typeof GraphBuilder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Graph page's builder: its tabs, the graph, and its table. */
export const Default: Story = {};

/** A pie of the cameras. */
export const Pie: Story = { args: { config: storyGraph({ type: "pie", x: "camera" }) } };
