import type { Meta, StoryObj } from "@storybook/react-vite";
import { graphPresetFiles } from "#queries/graph-presets";
import { GroupSettings } from "#routes/graph/-components/GroupSettings";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The settings of the presets in the first sample group. */
function Settings() {
  return (
    <StoryCombinedData>
      {(data) => {
        const files = graphPresetFiles(data);
        const group = files.find((file) => file.kind === "group");
        return <GroupSettings inside={files.filter((file) => file.group === group?.id)} />;
      }}
    </StoryCombinedData>
  );
}

const meta = { component: Settings } satisfies Meta<typeof Settings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The group's presets and their settings. */
export const Default: Story = {};
