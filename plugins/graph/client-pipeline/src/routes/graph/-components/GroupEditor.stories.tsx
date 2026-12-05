import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { graphPresetFiles } from "#queries/graph-presets";
import { GroupEditor } from "#routes/graph/-components/GroupEditor";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The editor for the first sample group, or for a new one. */
function Editor({ isNew }: { isNew: boolean }) {
  return (
    <StoryCombinedData>
      {(data) => {
        const files = graphPresetFiles(data);
        const group = isNew ? undefined : files.find((file) => file.kind === "group");
        return <GroupEditor group={group} files={files} onSaved={fn()} />;
      }}
    </StoryCombinedData>
  );
}

const meta = { component: Editor, args: { isNew: false } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved group's name, order and presets. */
export const Saved: Story = {};

/** A new group. */
export const New: Story = { args: { isNew: true } };
