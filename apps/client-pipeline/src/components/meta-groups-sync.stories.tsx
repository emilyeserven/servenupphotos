import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetaGroupsSync } from "#components/meta-groups-sync";

const meta = { component: MetaGroupsSync } satisfies Meta<typeof MetaGroupsSync>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Keeps the metadata groups in step; it draws nothing. */
export const Default: Story = {};
