import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoBooksNavItem } from "#components/PhotoBooksNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: PhotoBooksNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof PhotoBooksNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photo Books in the sidebar. */
export const Default: Story = {};
