import type { Meta, StoryObj } from "@storybook/react-vite";
import { HermesSettings } from "#components/HermesSettings";

const meta = { component: HermesSettings } satisfies Meta<typeof HermesSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Hermes's page in Settings, with its key and one other profile saved. */
export const Default: Story = {};
