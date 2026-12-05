import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceJoinFields, PlacesJoinWord } from "#components/place-join-fields";
import { storyPlaces } from "#utils/story-data";

const child = storyPlaces.find((place) => place.parent) ?? storyPlaces[0]!;

const meta = {
  component: PlaceJoinFields,
  args: {
    parent: storyPlaces.find((place) => place.id === child.parent),
    places: storyPlaces,
    id: child.id,
    name: child.name,
    parentRelation: "",
    childRelation: "",
    disabled: false,
    onChange: fn(),
  },
} satisfies Meta<typeof PlaceJoinFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How a place inside another reads in captions. */
export const Default: Story = {};

/** The word that joins two places. */
export const JoinWord: Story = { render: () => <PlacesJoinWord word="in" /> };
