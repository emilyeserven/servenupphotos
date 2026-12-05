import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapPin } from "lucide-react";
import { fn } from "storybook/test";
import { ChoiceRow } from "#components/choice-row";

const meta = {
  component: ChoiceRow,
  args: {
    label: "Kyoto",
    count: 42,
    on: false,
    onClick: fn(),
    icon: <MapPin className="size-4" />,
  },
} satisfies Meta<typeof ChoiceRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A choice that isn't picked. */
export const Default: Story = {};

/** The picked choice. */
export const On: Story = { args: { on: true } };

/** A choice one level down, dimmed because it would show no photos. */
export const NestedDimmed: Story = { args: { depth: 1, dimmed: true, count: 0, tag: "City" } };
