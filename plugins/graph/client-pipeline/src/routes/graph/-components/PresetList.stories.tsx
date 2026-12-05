import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { graphPresetFiles } from "#queries/graph-presets";
import { PresetList } from "#routes/graph/-components/PresetList";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The sample presets and groups, the first chosen. */
function List() {
  return (
    <StoryCombinedData>
      {(data) => {
        const files = graphPresetFiles(data);
        return <PresetList files={files} chosen={files[0]?.id ?? ""} onChoose={fn()} />;
      }}
    </StoryCombinedData>
  );
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The presets in their groups. */
export const Default: Story = {};
