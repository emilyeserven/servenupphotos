import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapViewControls } from "#components/map-view-controls";

const meta = {
  component: MapViewControls,
  args: {
    onReset: fn(),
    places: (
      <button type="button" className="rounded-md border px-3 py-1 text-sm">
        Places
      </button>
    ),
  },
} satisfies Meta<typeof MapViewControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's row of Places and reset. */
export const Default: Story = {};
