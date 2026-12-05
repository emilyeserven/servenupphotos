import type { Meta, StoryObj } from "@storybook/react-vite";
import { LightroomAlbumsPage } from "#routes/lightroom-albums/-components/LightroomAlbumsPage";
import { clearLightroomAlbums, seedLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: LightroomAlbumsPage,
  beforeEach: seedLightroomAlbums,
  parameters: { route: { path: "/lightroom-albums" } },
} satisfies Meta<typeof LightroomAlbumsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Lightroom Albums page, with two trips' albums. */
export const Default: Story = {};

/** Before any albums are imported. */
export const Empty: Story = { beforeEach: clearLightroomAlbums };
