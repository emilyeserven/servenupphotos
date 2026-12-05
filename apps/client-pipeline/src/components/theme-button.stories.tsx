import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeButton } from "#components/theme-button";
import { SidebarProvider } from "#components/ui/sidebar";

const meta = {
  component: ThemeButton,
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof ThemeButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The light and dark switch. */
export const Default: Story = {};
