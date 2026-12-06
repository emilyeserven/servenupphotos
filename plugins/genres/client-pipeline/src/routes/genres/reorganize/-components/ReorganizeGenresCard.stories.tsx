import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReorganizeGenresCard } from "#routes/genres/reorganize/-components/ReorganizeGenresCard";

const meta = { component: ReorganizeGenresCard } satisfies Meta<typeof ReorganizeGenresCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Moving genres under one another. */
export const Default: Story = {};
