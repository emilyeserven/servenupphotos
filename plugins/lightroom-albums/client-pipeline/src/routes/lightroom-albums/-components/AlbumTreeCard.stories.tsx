import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumTreeCard } from "#routes/lightroom-albums/-components/AlbumTreeCard";
import { useLightroomAlbumsStore } from "#stores/lightroom-albums";
import { seedLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: AlbumTreeCard,
  beforeEach: seedLightroomAlbums,
  parameters: { route: { path: "/lightroom-albums" } },
} satisfies Meta<typeof AlbumTreeCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The albums as a tree of folders. */
export const Tree: Story = {};

/** The albums as a board, one column per stage. */
export const Board: Story = {
  beforeEach: () => {
    seedLightroomAlbums();
    useLightroomAlbumsStore.setState({ view: "board" });
  },
};
