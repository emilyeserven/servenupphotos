import type { Meta, StoryObj } from "@storybook/react-vite";
import { InFlightBackupSection } from "#components/in-flight-backup";

const meta = { component: InFlightBackupSection } satisfies Meta<typeof InFlightBackupSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The backup of the photos in flight, with buttons to download or restore it. */
export const Default: Story = {};
