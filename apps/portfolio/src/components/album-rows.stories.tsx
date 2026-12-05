import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumRows, AlbumText, RowPhotos } from "#components/album-rows";
import { albumRows } from "#utils/album-layout";
import { albums } from "@servenup/shared/utils/groups";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const album = albums[0]!;

const meta = {
  component: AlbumRows,
  args: { rows: albumRows(album, storyPhotos).rows, onOpen: fn() },
} satisfies Meta<typeof AlbumRows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's photos in the rows its layout gives them. */
export const Default: Story = {};

/** One row of photos, the first with a caption beside it. */
export const Row: Story = {
  render: () => (
    <RowPhotos
      photos={storyPhotos.slice(0, 3)}
      onOpen={fn()}
      texts={
        new Map([[storyPhotos[0]!.id, { text: "The first morning.", side: "caption" as const }]])
      }
    />
  ),
};

/** Text written between an album's rows. */
export const Text: Story = { render: () => <AlbumText text="Two weeks in **Kyoto** and Osaka." /> };
