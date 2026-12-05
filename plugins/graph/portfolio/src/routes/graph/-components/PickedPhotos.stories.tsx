import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickedPhotos } from "#routes/graph/-components/PickedPhotos";
import { axisRows } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const config = storyGraph();

const meta = {
  component: PickedPhotos,
  args: {
    list: storyGraphPhotos,
    config,
    pick: { x: axisRows(storyGraphPhotos, config).at(-1)?.label ?? "" },
    onClear: fn(),
  },
  parameters: { route: { path: "/graph/" } },
} satisfies Meta<typeof PickedPhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos of the picked year, by season. */
export const Default: Story = {};
