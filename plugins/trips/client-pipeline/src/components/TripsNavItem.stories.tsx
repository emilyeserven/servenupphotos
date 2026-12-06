import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripsNavItem } from "#components/TripsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: TripsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof TripsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Trip Lines in the sidebar. */
export const Default: Story = {};
