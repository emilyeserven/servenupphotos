import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoSaveButton } from "#components/photo-save-button";
import { storySanitized } from "#utils/story-data";

const meta = {
  component: PhotoSaveButton,
  args: {
    file: "DSCF1234.jpg",
    sanitized: storySanitized,
    groups: { albums: [], tags: [], genres: [] },
    uploaded: true,
    onSaved: fn(),
  },
} satisfies Meta<typeof PhotoSaveButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo whose files are uploaded. */
export const Default: Story = {};

/** A photo that isn't uploaded yet. */
export const NotUploaded: Story = { args: { uploaded: false } };
