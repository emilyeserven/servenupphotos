import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { VisualsPickerPart } from "#components/visuals-picker-parts";
import { photos } from "#utils/all-photos";

const meta = {
  component: VisualsPickerPart,
  args: { section: "color", photos, filters: {}, info: { open: false, onToggle: fn() } },
} satisfies Meta<typeof VisualsPickerPart>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The color swatches. */
export const Color: Story = {};

/** How a photo matches the color, with its info open. */
export const Match: Story = {
  args: { section: "match", filters: { color: "red" }, info: { open: true, onToggle: fn() } },
};

/** The vividness slider. */
export const Vivid: Story = { args: { section: "vivid" } };

/** The orientation choices. */
export const Orientation: Story = { args: { section: "orientation" } };
