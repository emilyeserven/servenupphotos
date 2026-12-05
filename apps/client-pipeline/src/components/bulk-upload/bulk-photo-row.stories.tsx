import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkPhotoRow } from "#components/bulk-upload/bulk-photo-row";
import type { BulkPhoto } from "#utils/bulk-upload";
import { storyExifResponse, storyImageFile } from "#utils/story-data";

/** A photo in the bulk upload queue, at one step. */
function Row({ photo, step }: { photo?: File; step: BulkPhoto["step"] }) {
  if (!photo) return null;
  return (
    <BulkPhotoRow
      photo={{
        id: "story",
        file: photo,
        step,
        exif: storyExifResponse,
        suggestedName: "kyoto-lanterns",
        error: step === "failed" ? "R2 said no." : undefined,
      }}
    />
  );
}

const meta = {
  component: Row,
  args: { step: "waiting" },
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Row {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo waiting its turn. */
export const Waiting: Story = {};

/** A photo whose upload failed. */
export const Failed: Story = { args: { step: "failed" } };
