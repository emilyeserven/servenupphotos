import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GraphTypePicker } from "#components/GraphTypePicker";
import { storyGraph, storyGraphPhotos } from "#utils/story-graph";

const meta = {
  component: GraphTypePicker,
  args: { config: storyGraph(), onChange: fn(), list: storyGraphPhotos },
} satisfies Meta<typeof GraphTypePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The graph types, each with how well it fits the axes. */
export const Default: Story = {};
