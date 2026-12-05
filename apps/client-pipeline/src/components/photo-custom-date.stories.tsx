import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoCustomDate } from "#components/photo-custom-date";

const meta = {
  component: PhotoCustomDate,
  args: {
    value: "",
    exifDate: "2024:04:12 06:30:00",
    fileStem: "DSCF4800",
    disabled: false,
    onChange: fn(),
  },
} satisfies Meta<typeof PhotoCustomDate>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Going by the EXIF date. */
export const Default: Story = {};

/** A date written by hand. */
export const Custom: Story = { args: { value: "2024-04-13T07:00" } };
