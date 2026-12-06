import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumPage } from "#routes/albums/$id/-components/AlbumPage";
import { storyAlbum } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumPage,
  args: { id: storyAlbum.id },
  parameters: { route: { path: "/albums/$id", url: `/albums/${storyAlbum.id}` } },
} satisfies Meta<typeof AlbumPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's page, with its name and tabs. */
export const Default: Story = {};
