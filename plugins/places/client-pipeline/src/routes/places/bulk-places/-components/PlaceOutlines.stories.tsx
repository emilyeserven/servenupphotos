import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceOutlines } from "#routes/places/bulk-places/-components/PlaceOutlines";
import { storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PlaceOutlines,
  args: { asks: [{ place: storyPlaces[0]!, wikidata: "Q1050779" }] },
} satisfies Meta<typeof PlaceOutlines>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Offering a new place's outline from Wikidata. */
export const Default: Story = {};
