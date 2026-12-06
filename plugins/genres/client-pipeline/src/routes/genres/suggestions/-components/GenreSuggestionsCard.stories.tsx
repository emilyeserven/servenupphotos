import type { Meta, StoryObj } from "@storybook/react-vite";
import { GenreSuggestionsCard } from "#routes/genres/suggestions/-components/GenreSuggestionsCard";

const meta = { component: GenreSuggestionsCard } satisfies Meta<typeof GenreSuggestionsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Genre Suggestions tool. */
export const Default: Story = {};
