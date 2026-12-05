import type { Meta, StoryObj } from "@storybook/react-vite";
import { PruneTagsCard } from "#components/prune-tags/prune-tags-card";

const meta = { component: PruneTagsCard } satisfies Meta<typeof PruneTagsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Prune Tags tool. */
export const Default: Story = {};
