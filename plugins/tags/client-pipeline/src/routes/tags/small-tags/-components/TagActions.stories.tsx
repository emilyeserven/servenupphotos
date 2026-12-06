import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { usePhotosById } from "#routes/tags/small-tags/-components/SmallPhotos";
import { RemoveTag, RenameTag } from "#routes/tags/small-tags/-components/TagActions";
import { storySmallTag, storyTagLibrary } from "#routes/tags/small-tags/-utils/story-small-tags";

/** Removing or renaming the small tag. */
function Action({ rename }: { rename: boolean }) {
  const photos = usePhotosById();
  const props = {
    small: storySmallTag,
    library: storyTagLibrary,
    photos,
    pending: false,
    onSave: fn(),
  };
  return rename ? <RenameTag {...props} /> : <RemoveTag {...props} />;
}

const meta = { component: Action, args: { rename: false } } satisfies Meta<typeof Action>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Removing a tag. */
export const Remove: Story = {};

/** Renaming or merging a tag. */
export const Rename: Story = { args: { rename: true } };
