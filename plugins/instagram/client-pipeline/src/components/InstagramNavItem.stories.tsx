import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InstagramNavItem } from "#components/InstagramNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: InstagramNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof InstagramNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Instagram and Planned Posts in the sidebar. */
export const Default: Story = {};
