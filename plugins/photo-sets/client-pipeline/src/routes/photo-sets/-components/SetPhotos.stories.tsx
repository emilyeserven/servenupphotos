import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SetPhotos } from "#routes/photo-sets/-components/SetPhotos";
import { StoryPhotoSetsData } from "#routes/photo-sets/-utils/StoryPhotoSetsData";

/** The first four decided photos as a set's photos. */
function Photos({ empty }: { empty: boolean }) {
  return (
    <StoryPhotoSetsData>
      {({ byId }) => (
        <SetPhotos
          ids={empty ? [] : [...byId.keys()].slice(0, 4)}
          byId={byId}
          onAdd={fn()}
          onMove={fn()}
          onRemove={fn()}
        />
      )}
    </StoryPhotoSetsData>
  );
}

const meta = { component: Photos, args: { empty: false } } satisfies Meta<typeof Photos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A set's photos in order, the first on its marker. */
export const Default: Story = {};

/** A set with no photos yet. */
export const Empty: Story = { args: { empty: true } };
