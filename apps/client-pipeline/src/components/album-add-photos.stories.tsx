import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumAddOutcome, AlbumAddPhotos, useAlbumAdd } from "#components/album-add-photos";
import { storyAlbum } from "#utils/story-data";

/** The Add photos card for an album, with what adding did under it. */
function AlbumAdd() {
  const add = useAlbumAdd();
  return (
    <div className="flex flex-col gap-4">
      <AlbumAddPhotos album={storyAlbum} add={add.add} />
      <AlbumAddOutcome {...add} />
    </div>
  );
}

const meta = { component: AlbumAdd } satisfies Meta<typeof AlbumAdd>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking saved photos to add to an album. */
export const Default: Story = {};
