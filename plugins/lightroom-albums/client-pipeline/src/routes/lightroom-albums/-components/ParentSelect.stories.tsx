import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParentSelect } from "#routes/lightroom-albums/-components/ParentSelect";
import { seedLightroomAlbums, storyLightroomAlbum } from "#utils/story-lightroom";

const meta = {
  component: ParentSelect,
  args: { album: storyLightroomAlbum },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof ParentSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The dropdown of the folder the album is in. */
export const Default: Story = {};
