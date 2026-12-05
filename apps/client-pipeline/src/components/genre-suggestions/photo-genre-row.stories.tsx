import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoGenreRow } from "#components/genre-suggestions/photo-genre-row";
import { storyBulkTagPhoto } from "#utils/story-data";
import { storyGenreChoices, storyGenrePreview } from "#utils/story-genres";

const meta = {
  component: PhotoGenreRow,
  args: {
    plan: storyGenrePreview.photos[0]!,
    photo: storyBulkTagPhoto(0),
    options: [
      { id: "street", name: "Street", fresh: false },
      { id: "night-street", name: "Night street", fresh: true },
    ],
    choices: storyGenreChoices,
    onChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof PhotoGenreRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo's suggested genre. */
export const Default: Story = {};
