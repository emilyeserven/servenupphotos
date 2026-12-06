import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkPlacesCard } from "#routes/places/bulk-places/-components/BulkPlacesCard";

const meta = { component: BulkPlacesCard } satisfies Meta<typeof BulkPlacesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Bulk Places tool. */
export const Default: Story = {};
