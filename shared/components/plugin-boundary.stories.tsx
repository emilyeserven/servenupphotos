import type { Meta, StoryObj } from "@storybook/react-vite";
import { PluginBoundary } from "#components/plugin-boundary";

/** A plugin component that fails as it draws. */
function Broken(): never {
  throw new Error("This plugin failed to draw.");
}

const meta = {
  component: PluginBoundary,
  args: { plugin: "printing", children: <p className="text-sm">The plugin's card.</p> },
} satisfies Meta<typeof PluginBoundary>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A plugin component that draws, shown as it is. */
export const Working: Story = {};

/** A plugin component that fails, which shows nothing instead of taking the page down. */
export const Failing: Story = { args: { children: <Broken /> } };
