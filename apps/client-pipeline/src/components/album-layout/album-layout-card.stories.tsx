import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumLayoutCard } from "#components/album-layout/album-layout-card";
import { storyAlbum, storyAlbums } from "#utils/story-data";

const meta = {
  component: AlbumLayoutCard,
  args: { album: storyAlbum, albums: storyAlbums },
} satisfies Meta<typeof AlbumLayoutCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Laying out an album's photos in rows. */
export const Default: Story = {};
