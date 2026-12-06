import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DescriptionModePicker } from "#routes/tags/tools/-components/DescriptionMode";

const meta = {
  component: DescriptionModePicker,
  args: { value: "describe", onChange: fn() },
} satisfies Meta<typeof DescriptionModePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Describing tags with no description. */
export const Default: Story = {};

/** Judging the descriptions there are. */
export const Judge: Story = { args: { value: "judge" } };
