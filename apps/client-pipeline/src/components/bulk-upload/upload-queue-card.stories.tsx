import type { Meta, StoryObj } from "@storybook/react-vite";
import { UploadQueueCard } from "#components/bulk-upload/upload-queue-card";

const meta = { component: UploadQueueCard } satisfies Meta<typeof UploadQueueCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The upload queue card. */
export const Default: Story = {};
