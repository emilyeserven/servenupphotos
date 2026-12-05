import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RelatedPhotosNavItem } from "#components/RelatedPhotosNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: RelatedPhotosNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof RelatedPhotosNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Related Photos in the sidebar. */
export const Default: Story = {};
