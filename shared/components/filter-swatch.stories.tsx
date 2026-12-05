import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterSwatch } from "#components/filter-swatch";

const meta = {
  component: FilterSwatch,
  args: {
    fill: "#3b82f6",
    ringed: false,
    label: "Blue",
    count: 18,
    active: false,
    pick: { color: "blue" },
    clear: {},
  },
} satisfies Meta<typeof FilterSwatch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A color that isn't picked. */
export const Default: Story = {};

/** The picked color. */
export const Active: Story = { args: { active: true } };

/** White, ringed so it shows on a light page. */
export const Ringed: Story = {
  args: { fill: "#ffffff", ringed: true, label: "White", pick: { color: "white" } },
};
