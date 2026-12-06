import type { Meta, StoryObj } from "@storybook/react-vite";
import { PluginLink } from "#components/plugin-link";

const meta = {
  component: PluginLink,
  args: {
    to: "/places/bulk-places",
    children: "Bulk Places",
    className: "underline underline-offset-4",
    fallback: "Bulk Places (its plugin is off)",
  },
} satisfies Meta<typeof PluginLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A link to a plugin's page; the story's router has only one page, so it shows the fallback. */
export const Default: Story = {};
