import type { Meta, StoryObj } from "@storybook/react-vite";
import { DetailsPhotoPreview } from "#components/details-photo-preview";
import { storyFile } from "#utils/story-data";

const meta = {
  component: DetailsPhotoPreview,
  args: {
    imageUrl: storyFile().imageUrl,
    alt: "A canal in Amsterdam",
    children: <p className="text-sm">The photo's details.</p>,
  },
} satisfies Meta<typeof DetailsPhotoPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo beside its details. */
export const Default: Story = {};

/** Details with no image. */
export const NoImage: Story = { args: { imageUrl: undefined } };
