import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumPhotoGrid } from "#components/album-remove-one";
import { useAlbumRemove } from "#components/album-remove-photos";
import { useGroupPhotos } from "#components/group-photo-grid";
import { storyAlbum } from "#utils/story-data";

/** An album's photo grid, each photo with its remove button when `removable`. */
function AlbumGrid({ removable }: { removable: boolean }) {
  const { combined, photos } = useGroupPhotos("albums", new Set([storyAlbum.id]));
  return (
    <AlbumPhotoGrid
      album={storyAlbum}
      combined={combined}
      photos={photos}
      remove={useAlbumRemove()}
      removable={removable}
    />
  );
}

const meta = { component: AlbumGrid, args: { removable: true } } satisfies Meta<typeof AlbumGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The grid with a remove button on each photo. */
export const Removable: Story = {};

/** The grid without remove buttons. */
export const ReadOnly: Story = { args: { removable: false } };
