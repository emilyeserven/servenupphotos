import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CameraOverrideEditor,
  LensOverrideEditor,
} from "#routes/camera-overrides/-components/OverrideEditors";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: CameraOverrideEditor,
  args: { name: "X-T5", photos: storyCombinedPhotos.slice(0, 20) },
} satisfies Meta<typeof CameraOverrideEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera with no override yet. */
export const Camera: Story = {};

/** A lens with no override yet. */
export const Lens: Story = {
  render: () => (
    <LensOverrideEditor name="XF35mmF2 R WR" photos={storyCombinedPhotos.slice(0, 20)} />
  ),
};
