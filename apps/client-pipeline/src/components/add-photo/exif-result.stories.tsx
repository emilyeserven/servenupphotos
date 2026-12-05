import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExifResult } from "#components/add-photo/exif-result";
import { storyImageFile, storySanitized } from "#utils/story-data";
import { storyExifMutation, useStoryMutation } from "#utils/story-mutation";

/** The EXIF read of a picked photo. */
function Result({ photo }: { photo?: File }) {
  const mutation = useStoryMutation(storyExifMutation, photo);
  return (
    <ExifResult
      mutation={mutation}
      sanitized={storySanitized}
      groups={{ albums: [], tags: [], genres: [] }}
    />
  );
}

const meta = {
  component: Result,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Result {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Result>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's EXIF, read and sanitized. */
export const Default: Story = {};
