import type { Decorator } from "@storybook/react-vite";
import { SidebarMenu, SidebarProvider } from "#components/ui/sidebar";

// A sidebar for the pipeline's Storybook stories (docs/storybook.md) of a page's sidebar item,
// such as a plugin's.

/** Draws the story as an item of the sidebar's menu, which a sidebar item needs around it. */
export const withSidebarMenu: Decorator = (Story) => (
  <SidebarProvider>
    <SidebarMenu className="w-64">
      <Story />
    </SidebarMenu>
  </SidebarProvider>
);
