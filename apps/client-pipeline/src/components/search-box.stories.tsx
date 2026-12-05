import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SearchBox } from "#components/search-box";

const meta = {
  component: SearchBox,
  args: { value: "", onChange: fn(), label: "Search tags" },
} satisfies Meta<typeof SearchBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An empty search. */
export const Default: Story = {};

/** A typed search. */
export const Typed: Story = { args: { value: "night" } };
