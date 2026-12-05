import type { Meta, StoryObj } from "@storybook/react-vite";
import { SidebarCollapseButton } from "#components/sidebar-collapse-button";
import { SidebarProvider } from "#components/ui/sidebar";

const meta = {
  component: SidebarCollapseButton,
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof SidebarCollapseButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that folds the sidebar to its icons. */
export const Default: Story = {};
