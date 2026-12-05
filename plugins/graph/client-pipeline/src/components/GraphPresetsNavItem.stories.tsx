import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GraphPresetsNavItem } from "#components/GraphPresetsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: GraphPresetsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof GraphPresetsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Graph Presets in the sidebar. */
export const Default: Story = {};
