import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkQueue, BulkUploadPanel } from "#components/bulk-upload/bulk-upload-panel";

const meta = { component: BulkUploadPanel } satisfies Meta<typeof BulkUploadPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The panel to drop photos into. */
export const Default: Story = {};

/** The queue of photos being uploaded. */
export const Queue: Story = { render: () => <BulkQueue /> };
