import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LocalizationsNavItem } from "#components/LocalizationsNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: LocalizationsNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof LocalizationsNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Localizations in the sidebar. */
export const Default: Story = {};
