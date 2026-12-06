import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumDeleteCard } from "#routes/albums/$id/-components/AlbumDeleteCard";
import { storyAlbum, storyAlbums as albums } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumDeleteCard,
  args: { album: storyAlbum, albums, photoCount: 12 },
} satisfies Meta<typeof AlbumDeleteCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card that deletes an album with twelve photos. */
export const Default: Story = {};
