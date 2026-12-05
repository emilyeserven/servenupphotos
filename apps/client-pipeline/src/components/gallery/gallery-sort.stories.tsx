import type { Meta, StoryObj } from "@storybook/react-vite";
import { GallerySortToggle } from "#components/gallery/gallery-sort";

const meta = {
  component: GallerySortToggle,
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof GallerySortToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sorted by date taken. */
export const Default: Story = {};

/** Sorted by time of day. */
export const TimeOfDay: Story = { args: { sort: "time" } };
