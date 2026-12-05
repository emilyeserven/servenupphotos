import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PinChoiceFields, PinGroupChecks } from "#components/pin-display-fields";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";

const meta = {
  component: PinChoiceFields,
  args: { display: DEFAULT_COLOR_DISPLAY, defaultGrouping: 40, onChange: fn() },
} satisfies Meta<typeof PinChoiceFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pin size and grouping fields. */
export const Choices: Story = {};

/** The checkboxes for how groups look. */
export const GroupChecks: Story = {
  render: () => <PinGroupChecks display={DEFAULT_COLOR_DISPLAY} onChange={fn()} />,
};
