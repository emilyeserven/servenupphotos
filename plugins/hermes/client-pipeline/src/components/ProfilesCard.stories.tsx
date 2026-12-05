import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfilesCard } from "#components/ProfilesCard";

const meta = {
  component: ProfilesCard,
  args: { stored: [{ name: "photo-editor", key: { set: true, last4: "5678" } }] },
} satisfies Meta<typeof ProfilesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One other profile saved, with its key. */
export const Default: Story = {};

/** No other profiles yet. */
export const Empty: Story = { args: { stored: [] } };
