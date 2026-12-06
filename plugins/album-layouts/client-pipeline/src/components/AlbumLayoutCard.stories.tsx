import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumLayoutCard } from "#components/AlbumLayoutCard";
import { storyAlbum, storyAlbums } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumLayoutCard,
  args: { album: storyAlbum, albums: storyAlbums, saved: undefined },
} satisfies Meta<typeof AlbumLayoutCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Laying out an album's photos in rows. */
export const Default: Story = {};
