import type { Meta, StoryObj } from "@storybook/react-vite";
import { AltTextReview } from "#components/alt-text/alt-text-review";
import { storyBulkTagPhoto } from "#utils/story-data";

const photos = [storyBulkTagPhoto(0), storyBulkTagPhoto(1), storyBulkTagPhoto(2)];

const meta = {
  component: AltTextReview,
  args: {
    preview: {
      photos: photos.slice(0, 2).map((photo, i) => ({
        path: photo.path,
        name: photo.name,
        altText: [
          "Paper lanterns glow along a narrow street at dusk.",
          "A heron stands in a shallow river.",
        ][i]!,
        current: "",
      })),
      unknown: ["DSCF9999.jpg"],
      others: photos.slice(2),
    },
    pick: { branch: "photo-data", pullRequest: null, photoFiles: 412, withoutAltText: 3, photos },
  },
} satisfies Meta<typeof AltTextReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's alt text for two photos, to check before saving. */
export const Default: Story = {};
