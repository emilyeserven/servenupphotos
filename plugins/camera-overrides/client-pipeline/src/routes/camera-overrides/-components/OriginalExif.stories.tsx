import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OriginalExif } from "#routes/camera-overrides/-components/OriginalExif";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: OriginalExif,
  args: { photos: storyCombinedPhotos.slice(0, 20), subject: "lens", onUse: fn() },
} satisfies Meta<typeof OriginalExif>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The lens EXIF the photos were saved with. */
export const Default: Story = {};
