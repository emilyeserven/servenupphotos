import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SettingsSecret } from "#components/settings/secret-field";
import { storySettingsSection, useStorySettingsForm } from "#utils/story-settings";

/** The GitHub token field. */
function Secret({ set }: { set: boolean }) {
  const { form } = useStorySettingsForm();
  return (
    <SettingsSecret
      form={form}
      config={storySettingsSection}
      status={set ? { set: true, last4: "a1b2" } : { set: false }}
      onEdit={fn()}
    />
  );
}

const meta = { component: Secret, args: { set: true } } satisfies Meta<typeof Secret>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved token, showing its last four characters. */
export const Saved: Story = {};

/** No token yet. */
export const Unset: Story = { args: { set: false } };
