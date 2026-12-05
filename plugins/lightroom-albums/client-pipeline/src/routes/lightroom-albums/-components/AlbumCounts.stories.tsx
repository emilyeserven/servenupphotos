import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumCounts } from "#routes/lightroom-albums/-components/AlbumCounts";
import { seedLightroomAlbums, storyLightroomAlbum } from "#utils/story-lightroom";

const meta = {
  component: AlbumCounts,
  args: { album: storyLightroomAlbum },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof AlbumCounts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's photos now and at first, with how many were culled. */
export const Default: Story = {};
