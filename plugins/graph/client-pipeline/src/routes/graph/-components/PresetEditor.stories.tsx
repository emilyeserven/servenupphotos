import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PresetEditor } from "#routes/graph/-components/PresetEditor";
import { StoryGraphFiles } from "#routes/graph/-utils/StoryGraphFiles";

/** The editor for the first sample preset, or for a new one. */
function Editor({ isNew }: { isNew: boolean }) {
  return (
    <StoryGraphFiles kind="preset" isNew={isNew}>
      {(file, files) => <PresetEditor preset={file} files={files} onSaved={fn()} />}
    </StoryGraphFiles>
  );
}

const meta = { component: Editor, args: { isNew: false } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved preset's graph, name and group. */
export const Saved: Story = {};

/** A new preset. */
export const New: Story = { args: { isNew: true } };
