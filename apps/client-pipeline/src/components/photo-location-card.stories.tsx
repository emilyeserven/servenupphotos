import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NO_DETAILS } from "#components/photo-details";
import { PhotoLocationCard } from "#components/photo-location-card";

const meta = {
  component: PhotoLocationCard,
  args: {
    value: { ...NO_DETAILS, placeName: "Shirakawa", customCity: "Kyoto" },
    onChange: fn(),
    exifPlace: {
      city: "Kyoto",
      state: "Kyoto",
      country: "Japan",
      gpsPosition: "35.0116, 135.7681",
      createDate: "2025:04:02 18:31:00",
    },
    description: "Where the photo was taken.",
    disabled: false,
  },
} satisfies Meta<typeof PhotoLocationCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with a place name and a city. */
export const Default: Story = {};

/** A photo with no EXIF place. */
export const NoExif: Story = {
  args: {
    value: NO_DETAILS,
    exifPlace: { city: null, state: null, country: null, gpsPosition: null, createDate: null },
  },
};
