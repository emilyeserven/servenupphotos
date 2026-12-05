import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagToolPage } from "#components/tag-tool-page";

const meta = {
  component: TagToolPage,
  args: { slug: "bulk-tagging" },
  parameters: { route: { path: "/tag-tools/$section", url: "/tag-tools/bulk-tagging" } },
} satisfies Meta<typeof TagToolPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Bulk Tagging tool. */
export const Default: Story = {};
