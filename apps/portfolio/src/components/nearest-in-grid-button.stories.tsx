import type { Meta, StoryObj } from "@storybook/react-vite";
import { NearestInGridButton } from "#components/nearest-in-grid-button";
import { boundsOf, placedPhotos } from "#utils/map-photos";

const meta = {
  component: NearestInGridButton,
  args: { filters: {}, view: boundsOf(placedPhotos) },
} satisfies Meta<typeof NearestInGridButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the Grid sorted by distance from the map's center. */
export const Default: Story = {};
