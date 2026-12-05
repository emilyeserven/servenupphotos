import type { Meta, StoryObj } from "@storybook/react-vite";
import { SquareThumbnailImage } from "#components/square-thumbnail-image";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: SquareThumbnailImage,
  args: { name: "DSCF1234", url: storyPhoto.image.src },
} satisfies Meta<typeof SquareThumbnailImage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's Square Thumbnail. */
export const Default: Story = {};
