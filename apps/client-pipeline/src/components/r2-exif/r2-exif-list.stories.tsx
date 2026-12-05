import type { Meta, StoryObj } from "@storybook/react-vite";
import { R2ExifList } from "#components/r2-exif/r2-exif-list";
import { storyR2ExifPhoto } from "#utils/story-r2-exif";

const meta = {
  component: R2ExifList,
  args: {
    preview: {
      repo: "emilyeserven/servenupphotos",
      folder: "apps/portfolio/src/data/photos",
      branch: "photo-data",
      pullRequest: null,
      photoFiles: 412,
      unreadable: [],
      checked: 412,
      photos: [storyR2ExifPhoto],
    },
  },
} satisfies Meta<typeof R2ExifList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos whose R2 EXIF doesn't match their JSON. */
export const Default: Story = {};
