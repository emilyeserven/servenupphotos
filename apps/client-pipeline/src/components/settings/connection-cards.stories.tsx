import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConnectionCards } from "#components/settings/connection-cards";

const meta = { component: ConnectionCards } satisfies Meta<typeof ConnectionCards>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The GitHub and R2 settings cards. */
export const Default: Story = {};
