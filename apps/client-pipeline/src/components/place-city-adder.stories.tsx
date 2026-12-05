import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceCityAdders } from "#components/place-city-adder";
import { storyPlaces } from "#utils/story-data";

const unplaced = storyPlaces.find((place) => !place.city && !place.parent) ?? storyPlaces[0]!;

const meta = {
  component: PlaceCityAdders,
  args: {
    rows: [{ relation: "", id: unplaced.id }],
    places: storyPlaces,
    region: { city: "New York City", country: "United States of America" },
    disabled: false,
  },
} satisfies Meta<typeof PlaceCityAdders>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Offering the photo's city to a place that has none. */
export const Default: Story = {};
