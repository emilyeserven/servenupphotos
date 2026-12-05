import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RangePicker } from "#components/RangePicker";
import { storyGraph, storyGraphPhotos } from "#utils/story-graph";

const meta = {
  component: RangePicker,
  args: { config: storyGraph(), onChange: fn(), list: storyGraphPhotos },
} satisfies Meta<typeof RangePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Which years the graph shows, and its y axis's ends. */
export const Default: Story = {};
