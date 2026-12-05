import type { Meta, StoryObj } from "@storybook/react-vite";
import { Marker } from "@vis.gl/react-maplibre";
import { StoryMap } from "#components/story-map";

const meta = {
  component: StoryMap,
  args: {
    children: (
      <Marker longitude={135.77} latitude={35.01}>
        <span className="block size-4 rounded-full bg-red-500 ring-2 ring-white" />
      </Marker>
    ),
  },
} satisfies Meta<typeof StoryMap>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The map stories draw on, with one marker. */
export const Default: Story = {};
