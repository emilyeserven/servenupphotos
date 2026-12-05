import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FilterSelect } from "#routes/books/$id/-components/FilterSelect";

const meta = {
  component: FilterSelect,
  args: {
    label: "Show pages tagged",
    all: "All tags",
    options: [
      { value: "japan", label: "japan" },
      { value: "rural", label: "rural" },
    ],
    value: null,
    onChange: fn(),
  },
} satisfies Meta<typeof FilterSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every tag shown. */
export const Default: Story = {};

/** One tag chosen. */
export const Chosen: Story = { args: { value: "japan" } };
