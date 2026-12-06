import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LayoutRows } from "#components/LayoutRows";
import {
  storyCombinedPhotos,
  storyPhotoIds,
  storyPhotosById,
} from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: LayoutRows,
  args: {
    layout: [
      { textAbove: "## Day one", photos: storyPhotoIds.slice(0, 2), textBelow: "" },
      { textAbove: "", photos: storyPhotoIds.slice(2, 5), textBelow: "The walk home." },
    ],
    photos: storyCombinedPhotos.slice(0, 6),
    byId: storyPhotosById,
    onChange: fn(),
  },
} satisfies Meta<typeof LayoutRows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two rows of photos with text. */
export const Default: Story = {};
