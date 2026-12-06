import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScriptDisplaySetting } from "#components/ScriptDisplaySetting";

const meta = {
  component: ScriptDisplaySetting,
} satisfies Meta<typeof ScriptDisplaySetting>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Script display setting, as the Settings page shows it. */
export const Default: Story = {};
