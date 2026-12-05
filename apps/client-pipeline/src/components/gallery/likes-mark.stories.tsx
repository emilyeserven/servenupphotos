import type { Meta, StoryObj } from "@storybook/react-vite";
import { LikesMark } from "#components/gallery/likes-mark";
import { storyCombinedPhotos } from "#utils/story-data";

const photo = storyCombinedPhotos[0]!;

const meta = {
  component: LikesMark,
  args: {
    data: { id: photo.id },
    likers: new Map([
      [
        photo.id,
        [
          { id: "jane", name: "Jane" },
          { id: "dk", name: "DK" },
        ],
      ],
    ]),
  },
} satisfies Meta<typeof LikesMark>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo two people like. */
export const Default: Story = {};
