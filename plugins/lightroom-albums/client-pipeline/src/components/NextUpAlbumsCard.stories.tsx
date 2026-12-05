import type { Meta, StoryObj } from "@storybook/react-vite";
import { NextUpAlbumsCard } from "#components/NextUpAlbumsCard";
import { clearLightroomAlbums, seedLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: NextUpAlbumsCard,
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof NextUpAlbumsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Dashboard's card of the albums to work on next. */
export const Default: Story = {};

/** Before any albums are imported. */
export const Empty: Story = { beforeEach: clearLightroomAlbums };
