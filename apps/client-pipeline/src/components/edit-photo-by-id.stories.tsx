import type { Meta, StoryObj } from "@storybook/react-vite";
import { EditPhotoById } from "#components/edit-photo-by-id";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = { component: EditPhotoById, args: { id: storyCombinedPhotos[0]!.id } } satisfies Meta<
  typeof EditPhotoById
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Opening a photo for editing by its ID. */
export const Default: Story = {};
