import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ViaBySelect } from "#components/trip-lines/via-by-select";

const meta = {
  component: ViaBySelect,
  args: { value: "foot", onChange: fn(), label: "Via spot 1" },
} satisfies Meta<typeof ViaBySelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A via spot reached on foot. */
export const Default: Story = {};
