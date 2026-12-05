import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmWriteButton } from "#components/r2-exif/confirm-write";
import { storyR2ExifPhoto } from "#utils/story-r2-exif";

const meta = {
  component: ConfirmWriteButton,
  args: { photo: storyR2ExifPhoto, fields: [{ field: "city", value: "Kyoto", lightroom: true }] },
} satisfies Meta<typeof ConfirmWriteButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that writes the fixed EXIF to R2. */
export const Default: Story = {};
