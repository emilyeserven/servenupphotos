import type { Meta, StoryObj } from "@storybook/react-vite";
import { OrientationButtons } from "#components/gallery/orientation-buttons";

const meta = {
  component: OrientationButtons,
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof OrientationButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Showing photos of one orientation. */
export const Default: Story = {};
