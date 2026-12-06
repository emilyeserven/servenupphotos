import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ChangelogNavItem } from "#components/ChangelogNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: ChangelogNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof ChangelogNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Changelog in the sidebar. */
export const Default: Story = {};
