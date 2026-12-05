import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PresetRow } from "#components/PresetRow";

const meta = {
  component: PresetRow,
  args: {
    number: 1,
    label: "Postcard",
    width: 4,
    height: 6,
    unit: "in",
    onLabel: fn(),
    onWidth: fn(),
    onHeight: fn(),
    onUnit: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof PresetRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One print size's name, width, height and unit. */
export const Default: Story = {};
