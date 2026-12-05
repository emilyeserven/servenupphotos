import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PresetPicker } from "#routes/graph/-components/PresetPicker";
import { useSavedGraphs } from "#routes/graph/-utils/saved-graphs";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

/** The preset picker, with the presets saved in this browser. */
function Picker() {
  return (
    <PresetPicker
      config={storyGraph()}
      list={storyGraphPhotos}
      saved={useSavedGraphs()}
      onPick={fn()}
    />
  );
}

const meta = { component: Picker } satisfies Meta<typeof Picker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The site's presets by section, then the visitor's own. */
export const Default: Story = {};
