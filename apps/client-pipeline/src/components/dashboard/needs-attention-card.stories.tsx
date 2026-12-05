import type { Meta, StoryObj } from "@storybook/react-vite";
import { NeedsAttentionCard } from "#components/dashboard/needs-attention-card";

const meta = { component: NeedsAttentionCard } satisfies Meta<typeof NeedsAttentionCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What needs fixing, most urgent first. */
export const Default: Story = {};
