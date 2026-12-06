import type { Meta, StoryObj } from "@storybook/react-vite";
import { PluginIcon } from "#components/settings/plugin-icon";

const meta = { component: PluginIcon } satisfies Meta<typeof PluginIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The icon a plugin names, here the Photo Books plugin's. */
export const Named: Story = { args: { name: "book-open", className: "size-5" } };

/** A puzzle piece, for a plugin that names no icon Lucide has. */
export const Unknown: Story = { args: { name: "", className: "size-5" } };
