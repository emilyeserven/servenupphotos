import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SetMarker } from "#components/SetMarker";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

/** Five photos with a picture, as one Photo Set. */
const photos = placedPhotos.filter((photo) => photo.image).slice(0, 5);

const meta = {
  component: SetMarker,
  args: {
    group: {
      plugin: "photo-sets",
      id: "gyeongbokgung-at-night",
      name: "Gyeongbokgung at night",
      photos,
      longitude: photos[0]?.longitude ?? 0,
      latitude: photos[0]?.latitude ?? 0,
      approximate: false,
    },
    display: DEFAULT_MAP_DISPLAY,
    onOpen: fn(),
  },
  decorators: [
    (Story) => (
      <div className="relative m-8 size-16">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SetMarker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Photo Set's marker: its first photo, the next behind it, and how many it has. */
export const Default: Story = {};
