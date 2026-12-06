import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CaptionTemplatesNavItem } from "#components/CaptionTemplatesNavItem";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: CaptionTemplatesNavItem,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof CaptionTemplatesNavItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Captions in the sidebar. */
export const Default: Story = {};
