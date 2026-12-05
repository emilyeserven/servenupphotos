import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkTaggingCard } from "#components/bulk-tagging/bulk-tagging-card";

const meta = { component: BulkTaggingCard } satisfies Meta<typeof BulkTaggingCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Bulk Tagging tool. */
export const Default: Story = {};
