import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlagList } from "#components/FlagList";
import { useStoryAutogroupPhotos } from "@servenup/client-pipeline/src/utils/story-compare";

/** The first three photos, flagged for their crop. */
function Flags() {
  const items = useStoryAutogroupPhotos()
    .slice(0, 3)
    .map((entry) => ({
      entry,
      flag: { reason: "Crop to 4:5", note: "The crop is 7:5." },
      detail: "7:5",
    }));
  return <FlagList items={items} linkLabel="Open the photo" />;
}

const meta = { component: Flags } satisfies Meta<typeof Flags>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three flagged photos. */
export const Default: Story = {};
