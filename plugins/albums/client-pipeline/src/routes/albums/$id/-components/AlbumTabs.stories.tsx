import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumTabs } from "#routes/albums/$id/-components/AlbumTabs";
import { storyAlbum } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumTabs,
  args: { id: storyAlbum.id },
  parameters: { route: { path: "/albums/$id", url: `/albums/${storyAlbum.id}` } },
} satisfies Meta<typeof AlbumTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Photos, Info and Layout tabs. */
export const Default: Story = {};
