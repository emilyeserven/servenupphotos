import type { Meta, StoryObj } from "@storybook/react-vite";
import { StylePhotos } from "#components/describe-style/style-photos";
import { storyBulkTagPhoto } from "#utils/story-data";

const meta = {
  component: StylePhotos,
  args: { photos: Array.from({ length: 6 }, (_, i) => storyBulkTagPhoto(i)) },
} satisfies Meta<typeof StylePhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos sent with the prompt. */
export const Default: Story = {};
