import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumSuggestionsCard } from "#components/album-suggestions/album-suggestions-card";

const meta = { component: AlbumSuggestionsCard } satisfies Meta<typeof AlbumSuggestionsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Album Suggestions tool. */
export const Default: Story = {};
