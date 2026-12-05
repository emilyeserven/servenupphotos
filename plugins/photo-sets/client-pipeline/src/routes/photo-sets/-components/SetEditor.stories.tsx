import type { Meta, StoryObj } from "@storybook/react-vite";
import { SetEditor } from "#routes/photo-sets/-components/SetEditor";
import { StoryPhotoSetsData } from "#routes/photo-sets/-utils/StoryPhotoSetsData";

/** The editor for the first Photo Set, or a new one when there are none. */
function Editor() {
  return (
    <StoryPhotoSetsData>
      {({ sets, photos }) => (
        <SetEditor
          saved={sets[0] ?? { id: "", name: "Gyeongbokgung at night", photos: [] }}
          sets={sets}
          photos={photos}
        />
      )}
    </StoryPhotoSetsData>
  );
}

const meta = { component: Editor } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Photo Set's name and photos, with the photos to add. */
export const Default: Story = {};
