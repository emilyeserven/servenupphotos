import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReplaceImageCard } from "#components/edit-in-flight/replace-image-card";
import { storyEditable } from "#utils/story-edit";

const meta = {
  component: ReplaceImageCard,
  args: {
    editable: storyEditable,
    saved: storyEditable.data,
    savedCrop: null,
    unsaved: false,
    disabled: false,
  },
} satisfies Meta<typeof ReplaceImageCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Replacing a photo's image. */
export const Default: Story = {};
