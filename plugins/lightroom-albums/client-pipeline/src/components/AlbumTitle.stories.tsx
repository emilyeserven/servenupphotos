import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumTitle, StageSelect, Uncertain } from "#components/AlbumTitle";
import { seedLightroomAlbums, storyLightroomAlbum } from "#utils/story-lightroom";

const meta = {
  component: AlbumTitle,
  args: { album: storyLightroomAlbum },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof AlbumTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's name and folder. */
export const Default: Story = {};

/** An album Lightroom keeps offline. */
export const Offline: Story = { args: { album: { ...storyLightroomAlbum, offline: true } } };

/** The dropdown of the album's stage. */
export const Stage: Story = { render: (args) => <StageSelect album={args.album} /> };

/** The mark on a name the import wasn't sure of. */
export const UncertainMark: Story = {
  render: () => <Uncertain note="Read from a blurry screenshot." />,
};
