import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumBoard } from "#routes/lightroom-albums/-components/AlbumBoard";
import { seedLightroomAlbums, storyLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: AlbumBoard,
  args: { albums: storyLightroomAlbums },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof AlbumBoard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The albums in one column per stage. */
export const Default: Story = {};
