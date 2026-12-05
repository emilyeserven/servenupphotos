import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AxisSelect } from "#routes/graph/-components/AxisSelect";

const meta = {
  component: AxisSelect,
  args: {
    name: "X axis",
    value: "year",
    onChange: fn(),
    children: [
      <option key="year" value="year">
        Year
      </option>,
      <option key="season" value="season">
        Season
      </option>,
    ],
  },
} satisfies Meta<typeof AxisSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An axis's dropdown, the year chosen. */
export const Default: Story = {};
