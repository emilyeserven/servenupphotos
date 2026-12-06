import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkTaggingCard } from "#routes/tags/tools/-components/BulkTaggingCard";

const meta = { component: BulkTaggingCard } satisfies Meta<typeof BulkTaggingCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Bulk Tagging tool. */
export const Default: Story = {};
