import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumDeleteCard } from "#components/album-delete";
import { storyAlbum, storyAlbums as albums } from "#utils/story-data";

const meta = {
  component: AlbumDeleteCard,
  args: { album: storyAlbum, albums, photoCount: 12 },
} satisfies Meta<typeof AlbumDeleteCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card that deletes an album with twelve photos. */
export const Default: Story = {};
