import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SettingsSwitch } from "#components/settings-switch";

const meta = {
  component: SettingsSwitch,
  args: {
    id: "story-switch",
    config: {
      name: "showHidden",
      label: "Show hidden photos",
      help: "Lists photos hidden on the portfolio too.",
    },
    value: true,
    onChange: fn(),
  },
} satisfies Meta<typeof SettingsSwitch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A setting that's on. */
export const On: Story = {};

/** A setting that's off. */
export const Off: Story = { args: { value: false } };
