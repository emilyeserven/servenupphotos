import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { navGroups } from "#components/sidebar/nav-groups";
import { NavItem } from "#components/sidebar/nav-item";
import { SidebarMenu, SidebarProvider } from "#components/ui/sidebar";

const meta = {
  component: NavItem,
  args: { page: navGroups[0]!.items[0]!, onNavigate: fn() },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <SidebarMenu>
          <Story />
        </SidebarMenu>
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof NavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One page in the sidebar. */
export const Default: Story = {};
