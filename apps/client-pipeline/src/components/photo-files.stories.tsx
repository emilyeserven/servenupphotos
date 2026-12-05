import type { Meta, StoryObj } from "@storybook/react-vite";
import { DecidedPhotoFiles, PhotoFiles } from "#components/photo-files";

/** How many photo files there are, once they're read. */
function FileCount() {
  return (
    <PhotoFiles>
      {(files) => <p className="text-sm">{files.photos.length} photo files.</p>}
    </PhotoFiles>
  );
}

const meta = { component: FileCount } satisfies Meta<typeof FileCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Reading every photo file. */
export const Default: Story = {};

/** Reading the photos with every field decided. */
export const Decided: Story = {
  render: () => (
    <DecidedPhotoFiles>
      {(photos) => <p className="text-sm">{photos.length} decided photos.</p>}
    </DecidedPhotoFiles>
  ),
};
