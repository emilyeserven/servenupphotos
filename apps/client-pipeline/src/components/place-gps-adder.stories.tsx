import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceGpsAdders } from "#components/place-gps-adder";
import { storyPlaces } from "#utils/story-data";

const noGps = storyPlaces.find((place) => place.latitude === undefined) ?? storyPlaces[0]!;

const meta = {
  component: PlaceGpsAdders,
  args: {
    rows: [{ relation: "", id: noGps.id }],
    places: storyPlaces,
    exifGps: "40.734789, -73.990736",
    disabled: false,
  },
} satisfies Meta<typeof PlaceGpsAdders>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Offering the photo's GPS to a place that has none. */
export const Default: Story = {};
