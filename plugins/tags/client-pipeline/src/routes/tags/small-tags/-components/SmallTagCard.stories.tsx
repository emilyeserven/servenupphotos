import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { usePhotosById } from "#routes/tags/small-tags/-components/SmallPhotos";
import { SmallTagCard } from "#routes/tags/small-tags/-components/SmallTagCard";
import { storySmallTag, storyTagLibrary } from "#routes/tags/small-tags/-utils/story-small-tags";

/** One small tag's card. */
function Card({ failed }: { failed: boolean }) {
  const photos = usePhotosById();
  return (
    <SmallTagCard
      small={storySmallTag}
      library={storyTagLibrary}
      photos={photos}
      pending={false}
      onSave={fn()}
      error={failed ? new Error("GitHub said no.") : null}
    />
  );
}

const meta = { component: Card, args: { failed: false } } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tag on one photo. */
export const Default: Story = {};

/** A save that failed. */
export const Failed: Story = { args: { failed: true } };
