import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceBulkBar } from "#components/place-bulk-bar";
import { storyPlaces } from "#utils/story-data";

const meta = {
  component: PlaceBulkBar,
  args: { selected: storyPlaces.slice(0, 3), places: storyPlaces, onClear: fn() },
} satisfies Meta<typeof PlaceBulkBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three places chosen. */
export const Default: Story = {};
