import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DistanceBandTiles } from "#components/distance-band-tiles";
import { distanceKm } from "@servenup/shared/utils/distance";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const from = { latitude: 35.01, longitude: 135.77 };

/** The photos with a position, nearest first, as the Grid sorts them by Distance. */
const nearestFirst = storyPhotos
  .filter((photo) => photo.latitude !== null && photo.longitude !== null)
  .map((photo) => ({
    photo,
    km: distanceKm(from, { latitude: photo.latitude!, longitude: photo.longitude! }),
  }))
  .toSorted((a, b) => a.km - b.km)
  .map(({ photo }) => photo);

const meta = {
  component: DistanceBandTiles,
  args: {
    photos: nearestFirst.slice(0, 40),
    from,
    mode: "square",
    size: undefined,
    showInfo: false,
    onOpen: fn(),
  },
} satisfies Meta<typeof DistanceBandTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos in bands of how far they were taken from Kyoto. */
export const Default: Story = {};
