import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkRename } from "#components/bulk-upload/bulk-rename";
import { storyImageFile } from "#utils/story-data";

/** Renaming a queued photo. */
function Rename({ photo }: { photo?: File }) {
  return photo ? (
    <BulkRename
      photo={{ id: "story", file: photo, step: "waiting", suggestedName: "kyoto-lanterns" }}
    />
  ) : null;
}

const meta = {
  component: Rename,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Rename {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Rename>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Renaming a photo before it's uploaded. */
export const Default: Story = {};
