import type { Meta, StoryObj } from "@storybook/react-vite";
import { viewOnMapLink } from "#components/view-on-map-link";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

/** The link to a photo's spot on the map, or nothing for a photo with no position. */
function ViewOnMapLink({ index }: { index: number }) {
  const photo = storyPhotos.filter((p) => p.latitude !== null)[index] ?? storyPhotos[0]!;
  return <>{viewOnMapLink(photo)}</>;
}

const meta = { component: ViewOnMapLink, args: { index: 0 } } satisfies Meta<typeof ViewOnMapLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link for a photo with a GPS position. */
export const Default: Story = {};
