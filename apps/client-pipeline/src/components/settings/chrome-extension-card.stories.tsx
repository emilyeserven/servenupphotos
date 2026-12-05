import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChromeExtensionCard } from "#components/settings/chrome-extension-card";

const meta = { component: ChromeExtensionCard } satisfies Meta<typeof ChromeExtensionCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Chrome extension card. */
export const Default: Story = {};
