import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CoverPicker } from "#components/CoverPicker";
import {
  storyCombinedPhotos,
  storyPhotoIds,
  storyPhotosById,
} from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: CoverPicker,
  args: {
    covers: storyPhotoIds.slice(0, 2),
    photos: storyCombinedPhotos.slice(0, 6),
    byId: storyPhotosById,
    onChange: fn(),
  },
} satisfies Meta<typeof CoverPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two cover photos chosen. */
export const Default: Story = {};

/** No cover yet. */
export const Empty: Story = { args: { covers: [] } };
