import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShareThreshold } from "#components/color-match-control";

const meta = { component: ShareThreshold, args: { percent: 30, fallback: 25 } } satisfies Meta<
  typeof ShareThreshold
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The slider for how much of a photo the color needs. */
export const Default: Story = {};
