import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoGpsStatus } from "#components/photo-gps-status";
import { storyPlaces } from "#utils/story-data";

const meta = {
  component: PhotoGpsStatus,
  args: { exifGps: "35.0116, 135.7681", rows: [], places: storyPlaces },
} satisfies Meta<typeof PhotoGpsStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with GPS in its EXIF. */
export const Default: Story = {};

/** A photo with a custom position. */
export const Custom: Story = { args: { customGps: "34.9671, 135.7727" } };

/** A photo with no GPS at all. */
export const None: Story = { args: { exifGps: null } };
