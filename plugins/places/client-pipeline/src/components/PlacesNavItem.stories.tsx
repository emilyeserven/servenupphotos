import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlacesNavItem } from "#components/PlacesNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: PlacesNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof PlacesNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Places in the sidebar, with Location Names, Bulk Places and Localizations in its submenu. */
export const Default: Story = {};
