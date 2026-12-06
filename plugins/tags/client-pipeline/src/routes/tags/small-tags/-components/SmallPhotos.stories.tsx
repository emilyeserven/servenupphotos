import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  PickablePhoto,
  TaggedPhotos,
  usePhotosById,
} from "#routes/tags/small-tags/-components/SmallPhotos";
import { storyTagLibrary } from "#routes/tags/small-tags/-utils/story-small-tags";

/** The small tag's photos, or one photo to pick. */
function Photos({ pickable }: { pickable: boolean }) {
  const byId = usePhotosById();
  if (pickable)
    return <PickablePhoto photo={storyTagLibrary.photos[0]!} byId={byId} picked onToggle={fn()} />;
  return <TaggedPhotos photos={storyTagLibrary.photos} byId={byId} />;
}

const meta = { component: Photos, args: { pickable: false } } satisfies Meta<typeof Photos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos a tag is on. */
export const Default: Story = {};

/** A photo to pick. */
export const Pickable: Story = { args: { pickable: true } };
