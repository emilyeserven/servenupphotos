import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoShapeFilter } from "#components/photo-shape-filter";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: PhotoShapeFilter,
  args: { photos: storyCombinedPhotos, onChange: fn() },
} satisfies Meta<typeof PhotoShapeFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every shape. */
export const Default: Story = {};
