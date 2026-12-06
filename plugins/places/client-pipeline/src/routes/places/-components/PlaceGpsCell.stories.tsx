import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceGpsCell } from "#routes/places/-components/PlaceGpsCell";
import { storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PlaceGpsCell,
  args: { place: storyPlaces[0]!, places: storyPlaces, unmapped: 0 },
} satisfies Meta<typeof PlaceGpsCell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place with GPS. */
export const Default: Story = {};

/** A place whose photos have no GPS. */
export const Unmapped: Story = { args: { unmapped: 3 } };
