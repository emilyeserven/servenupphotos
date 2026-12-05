import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CropBox, CropFrame } from "#components/thumbnail-crop/crop-box";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

/** The crop box over a photo. */
function Box({ locked }: { locked: boolean }) {
  return (
    <CropFrame src={storyPhoto.image.src}>
      <CropBox
        placed={{ photo: { width: 1600, height: 1067 }, crop: { x: 267, y: 0, size: 1067 } }}
        locked={locked}
        overlays={["thirds"]}
        onCropChange={fn()}
      />
    </CropFrame>
  );
}

const meta = { component: Box, args: { locked: false } } satisfies Meta<typeof Box>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A square crop in the middle of the photo. */
export const Default: Story = {};

/** A crop that can't move. */
export const Locked: Story = { args: { locked: true } };
