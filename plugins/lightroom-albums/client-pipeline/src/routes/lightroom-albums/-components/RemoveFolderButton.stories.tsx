import type { Meta, StoryObj } from "@storybook/react-vite";
import { RemoveFolderButton } from "#routes/lightroom-albums/-components/RemoveFolderButton";
import { seedLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: RemoveFolderButton,
  args: { path: "Korea 2025" },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof RemoveFolderButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that deletes a folder with its albums, asking first. */
export const Default: Story = {};
