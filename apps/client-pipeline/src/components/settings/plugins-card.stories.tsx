import type { Meta, StoryObj } from "@storybook/react-vite";
import { PluginsCard } from "#components/settings/plugins-card";

const meta = { component: PluginsCard } satisfies Meta<typeof PluginsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Turning plugins on and off. */
export const Default: Story = {};
