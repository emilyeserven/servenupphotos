import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlacesFilter } from "#components/places-filter";
import { photos } from "#utils/all-photos";
import { locationOptions } from "#utils/filter-options";

const meta = {
  component: PlacesFilter,
  args: { options: locationOptions(photos, photos), selected: [], onChange: fn() },
} satisfies Meta<typeof PlacesFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Places button with nothing picked. */
export const Default: Story = {};
