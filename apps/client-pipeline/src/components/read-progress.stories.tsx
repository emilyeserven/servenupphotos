import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReadProgressView } from "#components/read-progress";

const meta = {
  component: ReadProgressView,
  args: { task: "missing-fields", label: "Reading the photo JSON…" },
} satisfies Meta<typeof ReadProgressView>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How far a read of every photo has come. */
export const Default: Story = {};

/** Reading the photos' R2 EXIF. */
export const R2Exif: Story = { args: { task: "r2-exif", label: "Reading R2…" } };
