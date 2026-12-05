import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BulkUploadDialog } from "#components/bulk-upload/bulk-upload-dialog";

const meta = { component: BulkUploadDialog, args: { open: true, onClose: fn() } } satisfies Meta<
  typeof BulkUploadDialog
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The bulk upload dialog. */
export const Default: Story = {};
