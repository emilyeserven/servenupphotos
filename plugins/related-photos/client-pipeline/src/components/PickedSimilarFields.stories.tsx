import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickedSimilarFields } from "#components/PickedSimilarFields";
import { foundIds, savedPhotoId, savedPicks } from "#utils/picks";
import { StoryRelatedData } from "#utils/StoryRelatedData";

/** The picks of the first saved photo with related photos. */
function Fields() {
  return (
    <StoryRelatedData>
      {({ photos, byId, photo, file }) => (
        <PickedSimilarFields
          self={savedPhotoId(photo)}
          found={foundIds(file)}
          picks={savedPicks(file)}
          onChange={fn()}
          photos={photos}
          byId={byId}
        />
      )}
    </StoryRelatedData>
  );
}

const meta = { component: Fields } satisfies Meta<typeof Fields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's picks, and the ones found automatically. */
export const Default: Story = {};
