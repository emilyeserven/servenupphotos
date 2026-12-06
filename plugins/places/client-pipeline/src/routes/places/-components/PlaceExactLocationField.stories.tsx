import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceExactLocationField } from "#routes/places/-components/PlaceExactLocationField";

const meta = {
  component: PlaceExactLocationField,
  args: { checked: true, hasGps: true, disabled: false, onChange: fn() },
} satisfies Meta<typeof PlaceExactLocationField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place whose GPS is its exact spot. */
export const Default: Story = {};

/** A place with no GPS. */
export const NoGps: Story = { args: { checked: false, hasGps: false } };
