import type { Meta, StoryObj } from "@storybook/react-vite";
import { SyncStatus } from "#components/sync-status";

const meta = { component: SyncStatus } satisfies Meta<typeof SyncStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Whether the combined files match the photo files. */
export const Default: Story = {};
