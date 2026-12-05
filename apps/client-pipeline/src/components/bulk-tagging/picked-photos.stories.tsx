import type { Meta, StoryObj } from "@storybook/react-vite";
import { PickedPhotos, PickedThumbnail } from "#components/bulk-tagging/picked-photos";
import { storyBulkTagPhoto } from "#utils/story-data";

const photos = Array.from({ length: 6 }, (_, i) => storyBulkTagPhoto(i));

const meta = { component: PickedPhotos, args: { photos } } satisfies Meta<typeof PickedPhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos picked for the prompt. */
export const Default: Story = {};

/** One picked photo's thumbnail. */
export const Thumbnail: Story = {
  render: () => <PickedThumbnail data={photos[0]!.data} alt={photos[0]!.name} />,
};
