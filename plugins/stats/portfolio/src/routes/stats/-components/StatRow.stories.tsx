import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GridRow, NarrowRow } from "#routes/stats/-components/StatRow";

const row = {
  label: "Fujifilm X-T5",
  detail: "2023 –",
  count: 412,
  filter: { camera: "Fujifilm X-T5" },
};

const meta = {
  component: GridRow,
  args: { row, max: 600, hideHint: false },
} satisfies Meta<typeof GridRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A row whose bar opens its photos on the Grid. */
export const Grid: Story = {};

/** A row that narrows another group, chosen. */
export const Narrow: Story = {
  render: () => <NarrowRow row={row} max={600} chosen onClick={fn()} />,
};
