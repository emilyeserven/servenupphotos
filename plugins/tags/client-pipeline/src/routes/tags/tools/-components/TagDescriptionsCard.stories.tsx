import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagDescriptionsCard } from "#routes/tags/tools/-components/TagDescriptionsCard";

const meta = { component: TagDescriptionsCard } satisfies Meta<typeof TagDescriptionsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Tag Descriptions tool. */
export const Default: Story = {};
