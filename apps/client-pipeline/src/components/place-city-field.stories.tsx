import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceCityField } from "#components/place-city-field";
import { storyPlaces } from "#utils/story-data";

const meta = {
  component: PlaceCityField,
  args: {
    value: "New York City",
    places: storyPlaces,
    disabled: false,
    help: "The city the place is in.",
    onChange: fn(),
  },
} satisfies Meta<typeof PlaceCityField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A chosen city. */
export const Default: Story = {};

/** No city yet. */
export const Empty: Story = { args: { value: "" } };
