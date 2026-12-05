import type { Meta, StoryObj } from "@storybook/react-vite";
import { PickedEditor } from "#components/PickedEditor";
import { StoryRelatedData } from "#utils/StoryRelatedData";

/** The editor for the first saved photo with related photos. */
function Editor() {
  return (
    <StoryRelatedData>
      {({ photos, byId, photo, file }) => (
        <PickedEditor photo={photo} file={file} photos={photos} byId={byId} />
      )}
    </StoryRelatedData>
  );
}

const meta = { component: Editor } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's picks, with Save. */
export const Default: Story = {};
