import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FormCondition } from "#components/caption-templates/form-condition";

const meta = {
  component: FormCondition,
  args: {
    form: { has: ["place1", "city"], lacks: ["place2"], text: "{place1}, {city}" },
    index: 0,
    onChange: fn(),
  },
} satisfies Meta<typeof FormCondition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place form used when there's one place and a city. */
export const Default: Story = {};
