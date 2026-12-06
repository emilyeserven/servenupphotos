import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceEditor } from "#routes/places/-components/PlaceEditor";
import { storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PlaceEditor,
  args: { folder: "places", place: storyPlaces[0]!, places: storyPlaces, onDone: fn() },
} satisfies Meta<typeof PlaceEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing a place. */
export const Default: Story = {};

/** Adding a new place. */
export const New: Story = { args: { place: null } };
