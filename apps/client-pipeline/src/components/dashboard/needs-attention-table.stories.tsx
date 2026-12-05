import type { Meta, StoryObj } from "@storybook/react-vite";
import { NeedsAttentionTable } from "#components/dashboard/needs-attention-table";
import { Button } from "#components/ui/button";

const meta = {
  component: NeedsAttentionTable,
  args: {
    rows: [
      {
        id: "trip-lines",
        urgency: "high",
        label: "Trip lines out of date",
        labelText: "Trip lines out of date",
        count: 2,
        countText: "2 days",
        fix: <Button size="sm">Open</Button>,
      },
      {
        id: "alt-text",
        urgency: "low",
        label: "Photos without alt text",
        labelText: "Photos without alt text",
        count: 14,
        countText: "14 photos",
        fix: <Button size="sm">Write</Button>,
      },
    ],
  },
} satisfies Meta<typeof NeedsAttentionTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two rows, one urgent. */
export const Default: Story = {};

/** Nothing to fix. */
export const Empty: Story = { args: { rows: [] } };
