import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BioNavItem } from "#components/BioNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: BioNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof BioNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Bio in the sidebar. */
export const Default: Story = {};
