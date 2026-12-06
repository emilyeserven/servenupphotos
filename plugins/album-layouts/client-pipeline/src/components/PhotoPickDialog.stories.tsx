import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoPickDialog } from "#components/PhotoPickDialog";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PhotoPickDialog,
  args: {
    label: "Add photos",
    title: "Add photos to the row",
    description: "Pick up to four photos.",
    choices: storyCombinedPhotos.slice(0, 12),
    max: 4,
    onPick: fn(),
  },
} satisfies Meta<typeof PhotoPickDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the photo picker. */
export const Default: Story = {};
