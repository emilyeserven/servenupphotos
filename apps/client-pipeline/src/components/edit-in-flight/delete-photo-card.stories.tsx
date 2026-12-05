import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeletePhotoCard } from "#components/edit-in-flight/delete-photo-card";
import { storyEditable } from "#utils/story-edit";

const meta = {
  component: DeletePhotoCard,
  args: { path: storyEditable.file.path, saved: storyEditable.data, fallbackTitle: "DSCF1234" },
} satisfies Meta<typeof DeletePhotoCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Deleting a photo. */
export const Default: Story = {};
