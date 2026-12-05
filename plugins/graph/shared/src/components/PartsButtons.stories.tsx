import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PartsButtons } from "#components/PartsButtons";
import { storyGraph } from "#utils/story-graph";

const meta = {
  component: PartsButtons,
  args: { config: storyGraph(), onChange: fn() },
} satisfies Meta<typeof PartsButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A split bar's parts, stacked. */
export const Stacked: Story = {};

/** Side by side. */
export const SideBySide: Story = { args: { config: storyGraph({ stacked: false }) } };
