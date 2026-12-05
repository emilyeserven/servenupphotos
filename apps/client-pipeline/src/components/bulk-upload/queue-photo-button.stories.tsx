import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { QueuePhotoButton } from "#components/bulk-upload/queue-photo-button";
import { storyExifResponse, storyImageFile } from "#utils/story-data";

/** The button that queues a read photo for upload. */
function Queue({ photo }: { photo?: File }) {
  return photo ? (
    <QueuePhotoButton photo={{ file: photo, exif: storyExifResponse }} onQueued={fn()} />
  ) : null;
}

const meta = {
  component: Queue,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Queue {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Queue>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo not queued yet. */
export const Default: Story = {};
