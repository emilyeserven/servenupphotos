import type { Meta, StoryObj } from "@storybook/react-vite";
import { R2ExifCard } from "#components/r2-exif/r2-exif-card";

const meta = { component: R2ExifCard, args: { canRead: true } } satisfies Meta<typeof R2ExifCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The R2 EXIF tool. */
export const Default: Story = {};

/** Before R2 is set up. */
export const NoR2: Story = { args: { canRead: false } };
