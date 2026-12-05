import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GearPhotosNavItem } from "#components/GearPhotosNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: GearPhotosNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof GearPhotosNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Gear Pictures in the sidebar. */
export const Default: Story = {};
