import type { Meta, StoryObj } from "@storybook/react-vite";
import { UploadButtons } from "#components/upload-buttons";

const meta = { component: UploadButtons } satisfies Meta<typeof UploadButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The upload one and bulk upload buttons. */
export const Default: Story = {};
