import type { Meta, StoryObj } from "@storybook/react-vite";
import { SmartAlbumCard } from "#components/SmartAlbumCard";
import { storyAlbum } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: SmartAlbumCard,
  args: { album: storyAlbum },
} satisfies Meta<typeof SmartAlbumCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Smart Album card of an album with no rules yet. */
export const Default: Story = {};
