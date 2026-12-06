import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoGenreRow } from "#routes/genres/suggestions/-components/PhotoGenreRow";
import {
  storyGenreChoices,
  storyGenrePreview,
} from "#routes/genres/suggestions/-utils/story-genres";
import { storyBulkTagPhoto } from "@servenup/client-pipeline/src/utils/story-data";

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
