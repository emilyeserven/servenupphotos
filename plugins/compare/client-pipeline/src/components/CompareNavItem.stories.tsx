import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CompareNavItem } from "#components/CompareNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: CompareNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof CompareNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Compare and Autogroup in the sidebar. */
export const Default: Story = {};
