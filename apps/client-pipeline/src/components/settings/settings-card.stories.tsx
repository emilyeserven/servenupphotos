import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsCard } from "#components/settings/settings-card";
import { storySettingsSection } from "#utils/story-settings";

const meta = {
  component: SettingsCard,
  args: {
    config: storySettingsSection,
    stored: { repo: "emilyeserven/servenupphotos", token: { set: true, last4: "a1b2" } },
  },
} satisfies Meta<typeof SettingsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The GitHub settings card. */
export const Default: Story = {};

/** Before anything is saved. */
export const Empty: Story = { args: { stored: {} } };
