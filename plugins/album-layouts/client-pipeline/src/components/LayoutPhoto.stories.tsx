import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LayoutPhotoList, LayoutThumbnail } from "#components/LayoutPhoto";
import { storyPhotoIds, storyPhotosById } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: LayoutPhotoList,
  args: { ids: storyPhotoIds.slice(0, 3), photos: storyPhotosById, onChange: fn() },
} satisfies Meta<typeof LayoutPhotoList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A row's photos, in order. */
export const Default: Story = {};

/** One photo's thumbnail. */
export const Thumbnail: Story = {
  render: () => (
    <LayoutThumbnail
      id={storyPhotoIds[0]!}
      photo={storyPhotosById.get(storyPhotoIds[0]!)}
      className="size-24"
    />
  ),
};
