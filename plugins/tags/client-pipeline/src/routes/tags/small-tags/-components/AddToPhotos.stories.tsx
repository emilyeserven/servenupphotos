import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AddToPhotos } from "#routes/tags/small-tags/-components/AddToPhotos";
import { usePhotosById } from "#routes/tags/small-tags/-components/SmallPhotos";
import { storySmallTag, storyTagLibrary } from "#routes/tags/small-tags/-utils/story-small-tags";

/** Adding the small tag to more photos. */
function Add() {
  const photos = usePhotosById();
  return (
    <AddToPhotos
      small={storySmallTag}
      library={storyTagLibrary}
      photos={photos}
      pending={false}
      onSave={fn()}
    />
  );
}

const meta = { component: Add } satisfies Meta<typeof Add>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking photos to add a small tag to. */
export const Default: Story = {};
