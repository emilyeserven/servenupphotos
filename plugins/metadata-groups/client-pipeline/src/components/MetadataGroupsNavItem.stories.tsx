import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MetadataGroupsNavItem } from "#components/MetadataGroupsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: MetadataGroupsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof MetadataGroupsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Metadata Groups in the sidebar. */
export const Default: Story = {};
