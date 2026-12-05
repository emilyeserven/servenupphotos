import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoLocationMap } from "#components/photo-location-map";

const meta = {
  component: PhotoLocationMap,
  args: { value: "", exifGps: "35.0116, 135.7681", disabled: false, onChange: fn() },
} satisfies Meta<typeof PhotoLocationMap>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pin at the photo's EXIF position. */
export const Default: Story = {};

/** A custom pin moved off the EXIF one. */
export const Custom: Story = { args: { value: "35.0036, 135.7786" } };
