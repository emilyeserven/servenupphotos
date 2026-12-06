import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumImportDialog } from "#components/AlbumImportDialog";
import { storyAlbum, storyPhotoIds } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: AlbumImportDialog,
  args: { album: storyAlbum, inAlbum: new Set(storyPhotoIds), onImport: fn() },
} satisfies Meta<typeof AlbumImportDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that imports a layout from another album. */
export const Default: Story = {};
