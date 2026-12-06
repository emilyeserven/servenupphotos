import type { Meta, StoryObj } from "@storybook/react-vite";
import { NearestInGridButton } from "#components/NearestInGridButton";
import { boundsOf, placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: NearestInGridButton,
  args: { filters: {}, view: boundsOf(placedPhotos) },
} satisfies Meta<typeof NearestInGridButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the Grid sorted by distance from the map's center. */
export const Default: Story = {};
