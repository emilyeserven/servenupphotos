import type { Meta, StoryObj } from "@storybook/react-vite";
import { AddAlbumButton } from "#routes/lightroom-albums/-components/AddAlbumButton";
import { seedLightroomAlbums } from "#utils/story-lightroom";

const meta = { component: AddAlbumButton, beforeEach: seedLightroomAlbums } satisfies Meta<
  typeof AddAlbumButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that adds an album by hand. */
export const Default: Story = {};
