import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupPhotoGrid, PhotoTile, useGroupPhotos } from "#components/group-photo-grid";
import { storyCombinedPhotos, storyTag } from "#utils/story-data";

/** The grid of a tag's photos, read from the combined lists. */
function TagPhotoGrid() {
  const { combined, photos } = useGroupPhotos("tags", new Set([storyTag.id]));
  return <GroupPhotoGrid combined={combined} photos={photos} />;
}

const meta = { component: TagPhotoGrid } satisfies Meta<typeof TagPhotoGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tag's photos in a grid. */
export const Default: Story = {};

/** One photo's tile. */
export const Tile: Story = { render: () => <PhotoTile photo={storyCombinedPhotos[0]!} /> };
