import type { Meta, StoryObj } from "@storybook/react-vite";
import { PickAxes } from "#routes/graph/-components/PickAxes";
import { pickedPhotos } from "#routes/graph/-utils/graph-pick";
import { axisRows } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const config = storyGraph();
const pick = { x: axisRows(storyGraphPhotos, config).at(-1)?.label ?? "" };

const meta = {
  component: PickAxes,
  args: {
    config,
    pick,
    picked: pickedPhotos(storyGraphPhotos, config, pick),
    total: storyGraphPhotos.length,
  },
} satisfies Meta<typeof PickAxes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What a picked bar is: its year, and its share of the photos. */
export const Default: Story = {};
