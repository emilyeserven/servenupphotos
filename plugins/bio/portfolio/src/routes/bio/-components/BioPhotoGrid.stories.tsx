import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BioPhotoGrid } from "#routes/bio/-components/BioPhotoGrid";
import { storyPhoto, storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: BioPhotoGrid,
  args: {
    photos: [
      ...storyPhotos.slice(0, 3).map((photo) => ({ photo: photo.id })),
      {
        portrait: {
          image: storyPhoto.image.src,
          small: storyPhoto.image.small,
          width: storyPhoto.image.width,
          height: storyPhoto.image.height,
          alt: "A self-portrait in a shop window.",
        },
      },
    ],
    onOpen: fn(),
  },
} satisfies Meta<typeof BioPhotoGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three photos and a self-portrait. */
export const Default: Story = {};
