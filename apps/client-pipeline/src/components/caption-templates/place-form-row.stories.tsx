import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceFormRow } from "#components/caption-templates/place-form-row";

const meta = {
  component: PlaceFormRow,
  args: {
    form: { has: ["place1"], text: "{place1}, {city}" },
    index: 0,
    total: 2,
    examples: [
      {
        photo: "DSCF1234.jpg",
        text: "Yasaka Shrine, Kyoto",
        values: { place1: "Yasaka Shrine", city: "Kyoto" },
      },
    ],
    shown: 0,
    onShuffle: fn(),
    onChange: fn(),
    onMove: fn(),
    onRemove: fn(),
    onFocus: fn(),
    fallback: { city: "Kyoto" },
  },
} satisfies Meta<typeof PlaceFormRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One place form with an example photo. */
export const Default: Story = {};
