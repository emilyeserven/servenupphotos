import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkUploadCard } from "#components/dashboard/bulk-upload-card";

const meta = { component: BulkUploadCard } satisfies Meta<typeof BulkUploadCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Dashboard's bulk upload card. */
export const Default: Story = {};
