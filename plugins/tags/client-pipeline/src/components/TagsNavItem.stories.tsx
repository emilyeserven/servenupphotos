import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TagsNavItem } from "#components/TagsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: TagsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof TagsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Tags in the sidebar, with Small Tags and the tag tools in its submenu. */
export const Default: Story = {};
