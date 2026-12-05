import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorData, RawColorData } from "#components/color-data";
import { storyColors } from "#utils/story-data";

const meta = { component: ColorData, args: { colors: storyColors } } satisfies Meta<
  typeof ColorData
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's color analysis. */
export const Default: Story = {};

/** The raw numbers behind it. */
export const Raw: Story = {
  render: () => <RawColorData samples={storyColors.samples} raw={storyColors.raw} />,
};
