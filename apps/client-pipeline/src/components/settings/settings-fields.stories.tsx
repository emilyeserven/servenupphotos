import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SettingsFields } from "#components/settings/settings-fields";
import { storySettingsSection, useStorySettingsForm } from "#utils/story-settings";

/** The GitHub card's fields. */
function Fields() {
  const { form } = useStorySettingsForm();
  return <SettingsFields form={form} config={storySettingsSection} onEdit={fn()} />;
}

const meta = { component: Fields } satisfies Meta<typeof Fields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The fields of a settings card. */
export const Default: Story = {};
