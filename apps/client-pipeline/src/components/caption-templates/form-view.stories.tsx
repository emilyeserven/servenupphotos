import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FormView } from "#components/caption-templates/form-view";

const meta = {
  component: FormView,
  args: {
    text: "{place1}, {city}",
    values: { place1: "Yasaka Shrine", city: "Kyoto" },
    onEdit: fn(),
    label: "Edit the form",
  },
} satisfies Meta<typeof FormView>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place form filled in for a photo. */
export const Default: Story = {};

/** A form the photo's places leave out. */
export const Dropped: Story = { args: { dropped: true } };
