import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoLightbox } from "#components/photo-lightbox";
import { storyPhoto, storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: PhotoLightbox,
  args: { photo: storyPhoto, photos: storyPhotos.slice(0, 10), onShow: fn(), onClose: fn() },
} satisfies Meta<typeof PhotoLightbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo viewer open on a photo, with the others to step through. */
export const Open: Story = {};

/** The viewer while it's closed, which draws nothing. */
export const Closed: Story = { args: { photo: null } };
