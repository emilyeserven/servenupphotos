import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoDeleted } from "#components/edit-in-flight/photo-deleted";
import { storyEditable } from "#utils/story-edit";

const meta = {
  component: PhotoDeleted,
  args: {
    result: {
      branch: "photo-data",
      changes: [],
      path: storyEditable.file.path,
      before: storyEditable.data,
      image: { key: storyEditable.image.key, deleted: true },
    },
  },
} satisfies Meta<typeof PhotoDeleted>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What shows once a photo is deleted. */
export const Default: Story = {};
