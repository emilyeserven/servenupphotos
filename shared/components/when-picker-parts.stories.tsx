import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WhenPickerPart } from "#components/when-picker-parts";
import { photos } from "#utils/all-photos";

const meta = {
  component: WhenPickerPart,
  args: { section: "range", photos, facet: photos, filters: {}, setFilters: fn() },
} satisfies Meta<typeof WhenPickerPart>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The From and To dates. */
export const Range: Story = {};

/** The months. */
export const Months: Story = { args: { section: "month" } };
