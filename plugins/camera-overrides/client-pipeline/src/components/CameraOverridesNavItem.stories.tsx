import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CameraOverridesNavItem } from "#components/CameraOverridesNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: CameraOverridesNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof CameraOverridesNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Camera Overrides in the sidebar. */
export const Default: Story = {};
