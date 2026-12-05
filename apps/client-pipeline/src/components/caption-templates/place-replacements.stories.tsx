import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceReplacements } from "#components/caption-templates/place-replacements";

const meta = {
  component: PlaceReplacements,
  args: {
    replacements: [{ from: "Station", to: "Stn." }],
    names: ["14th Street–Union Square Station", "Yasaka Shrine"],
    onChange: fn(),
  },
} satisfies Meta<typeof PlaceReplacements>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One replacement. */
export const Default: Story = {};

/** No replacements. */
export const Empty: Story = { args: { replacements: [] } };
