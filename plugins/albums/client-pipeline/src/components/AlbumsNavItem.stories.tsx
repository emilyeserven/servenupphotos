import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumsNavItem } from "#components/AlbumsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: AlbumsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof AlbumsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Albums in the sidebar, with Album Suggestions in its submenu. */
export const Default: Story = {};
