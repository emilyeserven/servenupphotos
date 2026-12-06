import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GenresNavItem } from "#components/GenresNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: GenresNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof GenresNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Genres in the sidebar, with Reorganize Genres and Genre Suggestions in its submenu. */
export const Default: Story = {};
