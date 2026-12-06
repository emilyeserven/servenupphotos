import type { Meta, StoryObj } from "@storybook/react-vite";
import { PluginLink } from "#components/plugin-link";

const meta = {
  component: PluginLink,
  args: {
    to: "/map",
    children: "View on map",
    className: "underline underline-offset-4",
    fallback: "The Map is off",
  },
} satisfies Meta<typeof PluginLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A link to the Maps plugin's page, or its fallback while the plugin is off. */
export const Default: Story = {};
