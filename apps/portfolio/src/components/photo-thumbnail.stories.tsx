import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoThumbnail, PhotoThumbnailButton } from "#components/photo-thumbnail";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: PhotoThumbnail,
  args: { image: storyPhoto.image },
  decorators: [
    (Story) => (
      <div className="size-24">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhotoThumbnail>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's Square Thumbnail. */
export const Default: Story = {};

/** The thumbnail as a button that opens the photo. */
export const Button: Story = {
  render: () => (
    <PhotoThumbnailButton image={storyPhoto.image} title={storyPhoto.title} onOpen={fn()} />
  ),
};

/** The button for a photo with no image. */
export const NoImage: Story = {
  render: () => <PhotoThumbnailButton image={null} title="A photo without an image" />,
};
