import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WhenFilter } from "#components/when-filter";
import { photos } from "#utils/all-photos";

const meta = {
  component: WhenFilter,
  args: { photos, facet: photos, filters: {}, setFilters: fn() },
} satisfies Meta<typeof WhenFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The When button with nothing set. */
export const Default: Story = {};
