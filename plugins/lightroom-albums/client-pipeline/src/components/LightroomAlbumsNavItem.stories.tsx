import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LightroomAlbumsNavItem } from "#components/LightroomAlbumsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: LightroomAlbumsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof LightroomAlbumsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Lightroom Albums in the sidebar. */
export const Default: Story = {};
