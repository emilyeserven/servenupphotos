import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GroupEditor } from "#routes/graph/-components/GroupEditor";
import { StoryGraphFiles } from "#routes/graph/-utils/StoryGraphFiles";

/** The editor for the first sample group, or for a new one. */
function Editor({ isNew }: { isNew: boolean }) {
  return (
    <StoryGraphFiles kind="group" isNew={isNew}>
      {(file, files) => <GroupEditor group={file} files={files} onSaved={fn()} />}
    </StoryGraphFiles>
  );
}

const meta = { component: Editor, args: { isNew: false } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved group's name, order and presets. */
export const Saved: Story = {};

/** A new group. */
export const New: Story = { args: { isNew: true } };
