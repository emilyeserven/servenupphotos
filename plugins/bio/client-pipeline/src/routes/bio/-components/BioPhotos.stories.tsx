import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BioPhotos } from "#routes/bio/-components/BioPhotos";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

/** The bio's photos: two decided photos and a self-portrait. */
function Photos() {
  return (
    <DecidedPhotoFiles>
      {(decided) => (
        <BioPhotos
          photos={[
            ...decided.slice(0, 2).map((photo) => ({ photo: photo.path })),
            {
              portrait: {
                image: storyPhoto.image.src,
                small: storyPhoto.image.small,
                width: storyPhoto.image.width,
                height: storyPhoto.image.height,
                alt: "A self-portrait in a shop window.",
              },
            },
          ]}
          byPath={new Map(decided.map((photo) => [photo.path, photo]))}
          actions={{ onMove: fn(), onRemove: fn(), onAlt: fn(), onAdd: fn() }}
        />
      )}
    </DecidedPhotoFiles>
  );
}

const meta = { component: Photos } satisfies Meta<typeof Photos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos on the bio. */
export const Default: Story = {};
