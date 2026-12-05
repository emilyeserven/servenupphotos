import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramAttentionLabel } from "#components/InstagramAttentionLabel";

const meta = {
  component: InstagramAttentionLabel,
  args: { label: "Instagram posts are scheduled for only 3 days" },
} satisfies Meta<typeof InstagramAttentionLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The label of the Needs attention row when a few days have a post scheduled. */
export const Default: Story = {};

/** The label when nothing is scheduled today. */
export const NothingToday: Story = {
  args: { label: "Nothing is scheduled on Instagram for today" },
};
