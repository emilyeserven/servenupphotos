import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutPreview } from "#components/LayoutPreview";
import {
  storyCombinedPhotos,
  storyPhotoIds,
  storyPhotosById,
} from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: LayoutPreview,
  args: {
    draft: {
      covers: storyPhotoIds.slice(0, 1),
      layout: [
        { textAbove: "## Day one", photos: storyPhotoIds.slice(0, 2), textBelow: "" },
        { textAbove: "", photos: storyPhotoIds.slice(2, 5), textBelow: "The walk home." },
      ],
    },
    photos: storyCombinedPhotos.slice(0, 6),
    byId: storyPhotosById,
  },
} satisfies Meta<typeof LayoutPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How the album's layout looks on the portfolio. */
export const Default: Story = {};
