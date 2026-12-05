import type { Meta, StoryObj } from "@storybook/react-vite";
import { R2ExifPhotoRow } from "#components/r2-exif/r2-exif-photo";
import { storyR2ExifPhoto } from "#utils/story-r2-exif";

const meta = { component: R2ExifPhotoRow, args: { photo: storyR2ExifPhoto } } satisfies Meta<
  typeof R2ExifPhotoRow
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo whose R2 EXIF doesn't match. */
export const Default: Story = {};

/** A photo whose R2 image couldn't be read. */
export const Failed: Story = { args: { photo: { ...storyR2ExifPhoto, error: "R2 said no." } } };
