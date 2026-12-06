import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { type PinDisplay, PinChoiceFields, PinGroupChecks } from "#components/pin-display-fields";

/** Pins as they are drawn by default. */
const DISPLAY: PinDisplay = { grouping: 40, pinSize: "small", showCounts: true, dimGroups: true };

const meta = {
  component: PinChoiceFields,
  args: { display: DISPLAY, defaultGrouping: 40, onChange: fn() },
} satisfies Meta<typeof PinChoiceFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pin size and grouping fields. */
export const Choices: Story = {};

/** The checkboxes for how groups look. */
export const GroupChecks: Story = {
  render: () => <PinGroupChecks display={DISPLAY} onChange={fn()} />,
};
