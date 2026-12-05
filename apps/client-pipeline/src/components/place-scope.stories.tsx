import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceScopeNote } from "#components/place-scope";

const meta = {
  component: PlaceScopeNote,
  args: {
    inCity: { name: "New York City", ids: new Set() },
    inside: undefined,
    showAll: false,
    onShowAll: fn(),
  },
} satisfies Meta<typeof PlaceScopeNote>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Listing only the places in the photo's city. */
export const Default: Story = {};

/** Listing every place. */
export const ShowAll: Story = { args: { showAll: true } };
