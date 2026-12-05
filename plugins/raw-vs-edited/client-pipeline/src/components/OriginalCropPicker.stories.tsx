import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OriginalCropPicker } from "#components/OriginalCropPicker";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: OriginalCropPicker,
  args: {
    src: storyPhoto.image.src,
    size: { width: 4032, height: 3024 },
    edit: { width: 3887, height: 2186 },
    saved: { x: 72, y: 380, width: 3887, height: 2186 },
    isSaved: true,
    onSave: fn(),
    saving: false,
    disabled: false,
  },
} satisfies Meta<typeof OriginalCropPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The saved crop, framed on the original. */
export const Default: Story = {};

/** A crop not saved yet, while it saves. */
export const Saving: Story = { args: { isSaved: false, saving: true } };
