import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LikesNavItem } from "#components/LikesNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: LikesNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof LikesNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** User Likes and Shared Likes in the sidebar. */
export const Default: Story = {};
