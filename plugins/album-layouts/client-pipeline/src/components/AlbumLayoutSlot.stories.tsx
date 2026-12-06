import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumLayoutSlot } from "#components/AlbumLayoutSlot";
import { storyAlbum, storyAlbums } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumLayoutSlot,
  args: { album: storyAlbum, albums: storyAlbums },
} satisfies Meta<typeof AlbumLayoutSlot>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's Layout tab, read from its layout file. */
export const Default: Story = {};
