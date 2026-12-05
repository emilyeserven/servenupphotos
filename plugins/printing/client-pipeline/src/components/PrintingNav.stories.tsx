import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PrintingNav } from "#components/PrintingNav";
import { withSidebarMenu } from "@servenup/client-pipeline/src/utils/story-sidebar";

const meta = {
  component: PrintingNav,
  args: { onNavigate: fn() },
  decorators: [withSidebarMenu],
} satisfies Meta<typeof PrintingNav>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Printing and its pages in the sidebar. */
export const Default: Story = {};
