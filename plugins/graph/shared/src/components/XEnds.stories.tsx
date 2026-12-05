import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { XEnds, YEnds } from "#components/XEnds";
import { axisRows } from "#utils/graph-data";
import { storyGraph, storyGraphPhotos } from "#utils/story-graph";

const config = storyGraph();
const rows = axisRows(storyGraphPhotos, config);

const meta = {
  component: XEnds,
  args: { name: "Year", rows, config, onChange: fn() },
} satisfies Meta<typeof XEnds>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The first and last year the graph shows. */
export const X: Story = {};

/** The y axis's lowest and highest counts. */
export const Y: Story = {
  render: () => <YEnds config={config} rows={rows} list={storyGraphPhotos} onChange={fn()} />,
};
