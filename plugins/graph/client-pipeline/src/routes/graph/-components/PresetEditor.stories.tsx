import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { graphPresetFiles } from "#queries/graph-presets";
import { PresetEditor } from "#routes/graph/-components/PresetEditor";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The editor for the first sample preset, or for a new one. */
function Editor({ isNew }: { isNew: boolean }) {
  return (
    <StoryCombinedData>
      {(data) => {
        const files = graphPresetFiles(data);
        const preset = isNew ? undefined : files.find((file) => file.kind === "preset");
        return <PresetEditor preset={preset} files={files} onSaved={fn()} />;
      }}
    </StoryCombinedData>
  );
}

const meta = { component: Editor, args: { isNew: false } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved preset's graph, name and group. */
export const Saved: Story = {};

/** A new preset. */
export const New: Story = { args: { isNew: true } };
