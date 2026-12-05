import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagDescriptionBatch } from "#components/tag-descriptions/tag-description-batch";
import { useSaveDescriptions } from "#components/tag-descriptions/tag-description-review";
import { storyCombinedPhotos, storyTags } from "#utils/story-data";

/** A batch of three tags to describe. */
function Batch() {
  const save = useSaveDescriptions();
  return (
    <TagDescriptionBatch
      mode="describe"
      batch={storyTags.slice(0, 3)}
      tags={storyTags}
      photos={storyCombinedPhotos}
      save={save}
    />
  );
}

const meta = { component: Batch } satisfies Meta<typeof Batch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three tags with the prompt to describe them. */
export const Default: Story = {};
