import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  AlbumRemoveOutcome,
  AlbumRemovePhotos,
  useAlbumRemove,
} from "#components/album-remove-photos";
import { storyAlbum, storyCombinedPhotos } from "#utils/story-data";

/** Picking an album's photos to take out, with what removing did under it. */
function AlbumRemove({ onDone }: { onDone: () => void }) {
  const remove = useAlbumRemove();
  return (
    <div className="flex flex-col gap-4">
      <AlbumRemovePhotos
        album={storyAlbum}
        photos={storyCombinedPhotos.slice(0, 12)}
        remove={remove}
        onDone={onDone}
      />
      <AlbumRemoveOutcome remove={remove} />
    </div>
  );
}

const meta = { component: AlbumRemove, args: { onDone: fn() } } satisfies Meta<typeof AlbumRemove>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album's photos to pick from. */
export const Default: Story = {};
