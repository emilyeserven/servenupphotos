import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumPhotoReorder } from "#components/album-photo-reorder";
import { storyAlbum, storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: AlbumPhotoReorder,
  args: { album: storyAlbum, photos: storyCombinedPhotos.slice(0, 12), onDone: fn() },
} satisfies Meta<typeof AlbumPhotoReorder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Dragging an album's photos into a new order. */
export const Default: Story = {};
