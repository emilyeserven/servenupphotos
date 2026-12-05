import type { Meta, StoryObj } from "@storybook/react-vite";
import { InFlightBackupKeeper } from "#components/in-flight-backup-keeper";

const meta = { component: InFlightBackupKeeper } satisfies Meta<typeof InFlightBackupKeeper>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Keeps a backup of the photos in flight; it draws nothing. */
export const Default: Story = {};
