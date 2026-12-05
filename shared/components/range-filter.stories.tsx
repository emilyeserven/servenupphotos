import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { cameraRanges, writeSetting } from "#components/camera-ranges";
import { RangeFilter } from "#components/range-filter";
import { photos } from "#utils/all-photos";

const meta = {
  component: RangeFilter,
  args: {
    label: "Aperture",
    values: cameraRanges(photos).values.aperture,
    range: undefined,
    write: writeSetting("aperture"),
    onDrag: fn(),
    onChange: fn(),
  },
} satisfies Meta<typeof RangeFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The whole range, with nothing set. */
export const Default: Story = {};

/** The ISO range. */
export const Iso: Story = {
  args: { label: "ISO", values: cameraRanges(photos).values.iso, write: writeSetting("iso") },
};
