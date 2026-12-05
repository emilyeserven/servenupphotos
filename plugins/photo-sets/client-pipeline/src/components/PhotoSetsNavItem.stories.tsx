import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoSetsNavItem } from "#components/PhotoSetsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: PhotoSetsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof PhotoSetsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photo Sets in the sidebar. */
export const Default: Story = {};
