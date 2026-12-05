import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsActions } from "#components/settings/settings-actions";
import { storySettingsSection, useStorySettingsForm } from "#utils/story-settings";

/** The GitHub card's Save and Test buttons. */
function Actions() {
  const { form, save, test } = useStorySettingsForm();
  return <SettingsActions form={form} config={storySettingsSection} save={save} test={test} />;
}

const meta = { component: Actions } satisfies Meta<typeof Actions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Save and Test buttons. */
export const Default: Story = {};
