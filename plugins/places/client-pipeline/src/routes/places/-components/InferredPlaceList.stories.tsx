import type { Meta, StoryObj } from "@storybook/react-vite";
import { InferredPlaceList } from "#routes/places/-components/InferredPlaceList";
import { storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: InferredPlaceList,
  args: { places: storyPlaces.slice(0, 6) },
} satisfies Meta<typeof InferredPlaceList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The places a photo's position falls in. */
export const Default: Story = {};
