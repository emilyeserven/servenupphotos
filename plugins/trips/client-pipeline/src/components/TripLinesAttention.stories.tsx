import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripLinesAttentionLabel } from "#components/TripLinesAttention";

const meta = {
  component: TripLinesAttentionLabel,
  args: { label: "Trip lines out of date with their photos", missing: 3 },
} satisfies Meta<typeof TripLinesAttentionLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The row's label, with how many photos are off their lines on hover. */
export const Default: Story = {};
