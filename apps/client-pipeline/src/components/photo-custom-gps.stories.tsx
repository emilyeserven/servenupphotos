import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoCustomGps } from "#components/photo-custom-gps";

const meta = {
  component: PhotoCustomGps,
  args: {
    value: "",
    exifGps: "35.0116, 135.7681",
    noGps: false,
    disabled: false,
    onChange: fn(),
    onNoGps: fn(),
  },
} satisfies Meta<typeof PhotoCustomGps>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with GPS in its EXIF and no custom position. */
export const Default: Story = {};

/** A custom position over the EXIF one. */
export const Custom: Story = { args: { value: "34.9671, 135.7727" } };

/** A photo marked as having no GPS. */
export const NoGps: Story = { args: { exifGps: null, noGps: true } };
