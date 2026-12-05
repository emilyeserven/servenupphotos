import type { Meta, StoryObj } from "@storybook/react-vite";
import { RemoveAlbumButton } from "#routes/lightroom-albums/-components/RemoveAlbumButton";
import { seedLightroomAlbums, storyLightroomAlbum } from "#utils/story-lightroom";

const meta = {
  component: RemoveAlbumButton,
  args: { album: storyLightroomAlbum },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof RemoveAlbumButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that removes an album, asking first. */
export const Default: Story = {};

/** Only its icon, as in the tree. */
export const IconOnly: Story = { args: { iconOnly: true } };
