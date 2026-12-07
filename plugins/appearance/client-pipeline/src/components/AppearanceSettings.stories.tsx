import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppearanceSettings } from "#components/AppearanceSettings";

const meta = { component: AppearanceSettings } satisfies Meta<typeof AppearanceSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Appearance's page in Settings, with the look the next Commit will have. */
export const Default: Story = {};
