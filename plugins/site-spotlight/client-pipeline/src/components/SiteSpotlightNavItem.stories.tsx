import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SiteSpotlightNavItem } from "#components/SiteSpotlightNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: SiteSpotlightNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof SiteSpotlightNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Site Spotlight in the sidebar's Publish section. */
export const Default: Story = {};
