import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagLibraryCard } from "#components/tag-library/tag-library-card";

const meta = { component: TagLibraryCard } satisfies Meta<typeof TagLibraryCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Tag Library tool. */
export const Default: Story = {};
