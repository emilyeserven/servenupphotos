import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GraphControls } from "#components/GraphControls";
import { storyGraph, storyGraphPhotos } from "#utils/story-graph";

const meta = {
  component: GraphControls,
  args: { config: storyGraph(), onChange: fn(), list: storyGraphPhotos },
} satisfies Meta<typeof GraphControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The graph's type, axes, parts and range pickers. */
export const Default: Story = {};
