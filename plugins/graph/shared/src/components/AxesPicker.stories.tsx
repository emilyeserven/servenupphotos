import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AxesPicker } from "#components/AxesPicker";
import { storyGraph } from "#utils/story-graph";

const meta = {
  component: AxesPicker,
  args: { config: storyGraph(), onChange: fn() },
} satisfies Meta<typeof AxesPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A bar graph's x axis and split. */
export const Bar: Story = {};

/** A scatterplot's x and y axes. */
export const Scatter: Story = { args: { config: storyGraph({ type: "scatter", y: "iso" }) } };
