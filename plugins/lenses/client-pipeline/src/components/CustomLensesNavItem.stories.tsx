import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CustomLensesNavItem } from "#components/CustomLensesNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: CustomLensesNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof CustomLensesNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Custom Lenses in the sidebar. */
export const Default: Story = {};
