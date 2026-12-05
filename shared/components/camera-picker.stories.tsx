import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CameraPicker } from "#components/camera-picker";
import { photos } from "#utils/all-photos";

const meta = {
  component: CameraPicker,
  args: { photos, filters: {}, source: { photos, shared: {}, camera: {} }, onChange: fn() },
} satisfies Meta<typeof CameraPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked yet. */
export const Default: Story = {};

/** An aperture range picked. */
export const ApertureSet: Story = { args: { filters: { aperture: "2~5.6" } } };
