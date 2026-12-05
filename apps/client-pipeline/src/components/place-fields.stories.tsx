import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceFields } from "#components/place-fields";
import { storyPlaces } from "#utils/story-data";

const meta = {
  component: PlaceFields,
  args: {
    value: {
      places: [{ relation: "", id: storyPlaces[0]!.id }],
      placeName: "",
      customCity: "",
      customCountry: "",
    },
    onChange: fn(),
    disabled: false,
    exifCountry: "United States of America",
    exifGps: "40.734789, -73.990736",
    exifCity: "New York City",
  },
} satisfies Meta<typeof PlaceFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo at one place. */
export const Default: Story = {};

/** A photo at no place yet. */
export const Empty: Story = {
  args: { value: { places: [], placeName: "", customCity: "", customCountry: "" } },
};
