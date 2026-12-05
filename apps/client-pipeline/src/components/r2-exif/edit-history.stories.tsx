import type { Meta, StoryObj } from "@storybook/react-vite";
import { EditHistory } from "#components/r2-exif/edit-history";
import { storyR2ExifPhoto } from "#utils/story-r2-exif";

const meta = { component: EditHistory, args: { photo: storyR2ExifPhoto } } satisfies Meta<
  typeof EditHistory
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The EXIF edits made to a photo's R2 image. */
export const Default: Story = {};
