import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingImageEditor } from "#components/edit-in-flight/missing-image-card";
import { storyEditable } from "#utils/story-edit";

const meta = {
  component: MissingImageEditor,
  args: {
    missing: {
      file: storyEditable.file,
      data: { ...storyEditable.data, images: {} },
      missingImage: true,
    },
  },
} satisfies Meta<typeof MissingImageEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo whose image isn't on R2. */
export const Default: Story = {};
