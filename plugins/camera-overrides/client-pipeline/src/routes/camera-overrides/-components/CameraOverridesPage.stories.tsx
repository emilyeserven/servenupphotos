import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraOverridesPage } from "#routes/camera-overrides/-components/CameraOverridesPage";

const meta = {
  component: CameraOverridesPage,
  parameters: { route: { path: "/camera-overrides" } },
} satisfies Meta<typeof CameraOverridesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Camera Overrides page. */
export const Default: Story = {};
