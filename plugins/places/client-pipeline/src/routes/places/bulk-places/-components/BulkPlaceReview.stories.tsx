import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkPlaceReview } from "#routes/places/bulk-places/-components/BulkPlaceReview";
import { storyBulkTagPhoto, storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: BulkPlaceReview,
  args: {
    review: {
      plans: [
        {
          photo: storyBulkTagPhoto(0),
          place: storyPlaces[0],
          rows: [{ relation: "", id: storyPlaces[0]!.id }],
          customCity: "",
          customCountry: "",
        },
        {
          photo: storyBulkTagPhoto(1),
          rows: [],
          customCity: "New York City",
          customCountry: "United States of America",
        },
      ],
      newPlaces: [],
      unknown: [],
      others: [storyBulkTagPhoto(2)],
      names: {},
      wikidata: {},
    },
  },
} satisfies Meta<typeof BulkPlaceReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's places for two photos, to check before saving. */
export const Default: Story = {};
