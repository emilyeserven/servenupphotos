import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LabelDays } from "#components/trips/label-days";

const meta = {
  component: LabelDays,
  args: {
    label: { name: "Seoul", start: "2026-09-12", end: "2026-09-15" },
    dates: ["2026-09-12", "2026-09-13", "2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17"],
    taken: new Set(["2026-09-16"]),
    onChange: fn(),
  },
} satisfies Meta<typeof LabelDays>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A label's days, one day taken by another label. */
export const Default: Story = {};
