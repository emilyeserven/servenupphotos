import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RegionOverrideField } from "#components/region-override-field";

const meta = {
  component: RegionOverrideField,
  args: {
    id: "story-city",
    kind: "city",
    value: "",
    placeholder: "New York City",
    disabled: false,
    onChange: fn(),
  },
} satisfies Meta<typeof RegionOverrideField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No override, showing the EXIF city. */
export const Default: Story = {};

/** A chosen city. */
export const Chosen: Story = { args: { value: "Kyoto" } };
