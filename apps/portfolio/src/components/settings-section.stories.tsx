import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsSection } from "#components/settings-section";

const meta = {
  component: SettingsSection,
  args: {
    id: "theme",
    title: "Theme",
    description: "Light, dark, or whichever your computer is set to.",
    children: <p className="text-sm">The setting's controls.</p>,
  },
} satisfies Meta<typeof SettingsSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A section of the Settings page. */
export const Default: Story = {};
