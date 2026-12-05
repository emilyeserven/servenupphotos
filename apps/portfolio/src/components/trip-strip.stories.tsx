import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripStrip } from "#components/trip-strip";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const photos = storyPhotos.slice(0, 8);

const meta = {
  component: TripStrip,
  args: {
    page: {
      id: "kyoto",
      name: "Kyoto",
      start: "2024-04-10",
      end: "2024-04-14",
      days: [{ day: "2024-04-10", photos: photos.map(({ id }) => ({ id })) }],
    },
    photos,
    onOpen: fn(),
  },
} satisfies Meta<typeof TripStrip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A trip's name and dates with a strip of its photos. */
export const Default: Story = {};
