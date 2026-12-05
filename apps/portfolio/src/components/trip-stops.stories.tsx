import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripStops } from "#components/trip-stops";

const meta = {
  component: TripStops,
  args: {
    stops: [
      { name: "Kyoto Station", kind: "station" },
      {
        name: "Fushimi Inari Taisha",
        kind: "visit",
        note: "The thousand gates.",
        link: "https://inari.jp/",
      },
      { name: "Nishiki Market", kind: "food" },
    ],
  },
} satisfies Meta<typeof TripStops>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's stops, one after another. */
export const Default: Story = {};
