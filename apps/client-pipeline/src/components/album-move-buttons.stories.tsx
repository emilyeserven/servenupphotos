import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumMoveButtons } from "#components/album-move-buttons";
import { storyAlbum, storyAlbums as albums } from "#utils/story-data";

const meta = { component: AlbumMoveButtons, args: { album: storyAlbum, albums } } satisfies Meta<
  typeof AlbumMoveButtons
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The buttons that move an album up or down the list. */
export const Default: Story = {};
