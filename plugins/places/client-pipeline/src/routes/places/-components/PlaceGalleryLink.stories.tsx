import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceGalleryButton, PlacePhotoCount } from "#routes/places/-components/PlaceGalleryLink";
import { storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PlaceGalleryButton,
  args: { place: storyPlaces[0]! },
} satisfies Meta<typeof PlaceGalleryButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the place's photos in the Gallery. */
export const Default: Story = {};

/** A city's photo count, linking to its photos. */
export const PhotoCount: Story = {
  render: () => (
    <PlacePhotoCount
      node={{
        key: "city:new-york-city",
        kind: "city",
        name: "New York City",
        parentKey: "",
        photos: 42,
      }}
    />
  ),
};
