import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ComparisonModePicker, EditComparison } from "#components/EditComparison";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const [edited, original] = storyPhotos;

const meta = {
  component: EditComparison,
  args: {
    edited: edited!.image,
    original: original!.image,
    alt: "The edit next to its unedited original.",
    mode: "slider",
    maxHeight: "70vh",
  },
} satisfies Meta<typeof EditComparison>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The edit over its original, with a slider between them. */
export const Slider: Story = {};

/** The two side by side. */
export const Side: Story = { args: { mode: "side" } };

/** One at a time, switched with a button. */
export const Switch: Story = { args: { mode: "switch" } };

/** The picker between the three ways to compare. */
export const ModePicker: Story = {
  render: () => <ComparisonModePicker mode="slider" onChange={fn()} />,
};
