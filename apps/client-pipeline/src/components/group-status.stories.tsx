import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupStatus } from "#components/group-status";

const meta = {
  component: GroupStatus,
  args: {
    inFlight: true,
    pullRequestUrl: "https://github.com/emilyeserven/servenupphotos/pull/90",
  },
} satisfies Meta<typeof GroupStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album only in the photo data pull request. */
export const InFlight: Story = {};

/** An album already on the portfolio. */
export const Published: Story = { args: { inFlight: false } };
