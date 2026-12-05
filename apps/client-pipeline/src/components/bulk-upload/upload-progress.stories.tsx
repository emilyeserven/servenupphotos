import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { UploadProgressBadge, UploadQueueSection } from "#components/bulk-upload/upload-progress";

const meta = { component: UploadProgressBadge } satisfies Meta<typeof UploadProgressBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How far the uploads have come. */
export const Default: Story = {};

/** The upload queue in the sidebar. */
export const Section: Story = { render: () => <UploadQueueSection onNavigate={fn()} /> };
