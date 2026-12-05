import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewGenreList } from "#components/genre-suggestions/new-genre-list";
import { storyGenreChoices, storyGenrePreview } from "#utils/story-genres";

const meta = {
  component: NewGenreList,
  args: {
    preview: storyGenrePreview,
    genres: [],
    choices: storyGenreChoices,
    onChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof NewGenreList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The new genres the LLM suggests. */
export const Default: Story = {};
