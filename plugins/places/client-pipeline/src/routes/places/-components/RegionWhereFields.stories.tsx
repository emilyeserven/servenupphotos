import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RegionWhereFields } from "#routes/places/-components/RegionWhereFields";

const meta = {
  component: RegionWhereFields,
  args: {
    kind: "city",
    value: { state: "New York", country: "United States of America" },
    disabled: false,
    onChange: fn(),
  },
} satisfies Meta<typeof RegionWhereFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A city's state and country. */
export const Default: Story = {};

/** A state's country. */
export const State: Story = { args: { kind: "state", value: { state: "", country: "Japan" } } };
