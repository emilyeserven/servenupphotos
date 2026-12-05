import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StatChoices } from "#components/StatChoices";

const meta = {
  component: StatChoices,
  args: { value: "year", onPick: fn() },
} satisfies Meta<typeof StatChoices>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every stat to pick from, the year picked. */
export const Default: Story = {};

/** With a choice for none, such as no split. */
export const WithNone: Story = { args: { value: "", none: "No split" } };
