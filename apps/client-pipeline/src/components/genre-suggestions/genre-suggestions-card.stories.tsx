import type { Meta, StoryObj } from "@storybook/react-vite";
import { GenreSuggestionsCard } from "#components/genre-suggestions/genre-suggestions-card";

const meta = { component: GenreSuggestionsCard } satisfies Meta<typeof GenreSuggestionsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Genre Suggestions tool. */
export const Default: Story = {};
