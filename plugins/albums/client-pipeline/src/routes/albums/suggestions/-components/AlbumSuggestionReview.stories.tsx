import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumSuggestionReview } from "#routes/albums/suggestions/-components/AlbumSuggestionReview";
import { storyAlbum, storyBulkTagPhoto } from "@servenup/client-pipeline/src/utils/story-data";

const photos = [storyBulkTagPhoto(0), storyBulkTagPhoto(1), storyBulkTagPhoto(2)];

const meta = {
  component: AlbumSuggestionReview,
  args: {
    preview: {
      albums: [
        {
          id: storyAlbum.id,
          name: storyAlbum.name,
          description: storyAlbum.description ?? "",
          parent: "",
          new: false,
          photos: [photos[0]!.path],
          reason: "It fits the album's theme.",
        },
        {
          id: "night-walks",
          name: "Night Walks",
          description: "Streets after dark.",
          parent: "",
          new: true,
          photos: [photos[1]!.path],
          reason: "A new album for the night photos.",
        },
      ],
      unknown: [],
      others: photos.slice(2),
    },
    pick: { branch: "photo-data", pullRequest: null, photoFiles: 412, withoutAlbum: 3, photos },
  },
} satisfies Meta<typeof AlbumSuggestionReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's album picks, one of them a new album. */
export const Default: Story = {};
