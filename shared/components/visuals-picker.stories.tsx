import type { Meta, StoryObj } from "@storybook/react-vite";
import { VisualsPicker } from "#components/visuals-picker";
import { photos } from "#utils/all-photos";

const meta = { component: VisualsPicker, args: { photos, filters: {} } } satisfies Meta<
  typeof VisualsPicker
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked yet. */
export const Default: Story = {};

/** Blue picked, matching photos where it's at least 30% of the photo, horizontal only. */
export const Set: Story = {
  args: { filters: { color: "blue", match: "threshold", min: 30, orientation: "horizontal" } },
};
