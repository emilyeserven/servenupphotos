import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramCard } from "#components/dashboard/instagram-card";

const meta = { component: InstagramCard } satisfies Meta<typeof InstagramCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Dashboard's Instagram card. */
export const Default: Story = {};
