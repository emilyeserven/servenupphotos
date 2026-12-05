import type { Meta, StoryObj } from "@storybook/react-vite";
import { BucketFilterBar } from "#components/bucket-filters";

const meta = {
  component: BucketFilterBar,
  args: { filters: {}, shown: 120, total: 120, stateKnown: true },
  parameters: { route: { url: "/bucket" } },
} satisfies Meta<typeof BucketFilterBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The R2 page's filters with nothing set. */
export const Default: Story = {};

/** Filtered to images no photo uses. */
export const Filtered: Story = { args: { filters: { data: "unsaved" }, shown: 8 } };
