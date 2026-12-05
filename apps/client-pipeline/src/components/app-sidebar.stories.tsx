import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppSidebar } from "#components/app-sidebar";
import { SidebarProvider } from "#components/ui/sidebar";

const meta = {
  component: AppSidebar,
  parameters: { layout: "fullscreen", route: { url: "/gallery" } },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof AppSidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pipeline's sidebar with the Gallery open. */
export const Default: Story = {};
