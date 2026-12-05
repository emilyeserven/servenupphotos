import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NavGroup } from "#components/sidebar/nav-group";
import { navGroups } from "#components/sidebar/nav-groups";
import { SidebarProvider } from "#components/ui/sidebar";

const meta = {
  component: NavGroup,
  args: { group: navGroups[0]!, onNavigate: fn() },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof NavGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The sidebar's first group of pages. */
export const Default: Story = {};
