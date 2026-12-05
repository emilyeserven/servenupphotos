import type { Meta, StoryObj } from "@storybook/react-vite";
import { MismatchForm } from "#components/r2-exif/mismatch-form";
import { storyR2ExifPhoto } from "#utils/story-r2-exif";

const meta = { component: MismatchForm, args: { photo: storyR2ExifPhoto } } satisfies Meta<
  typeof MismatchForm
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing which value each mismatched field keeps. */
export const Default: Story = {};
