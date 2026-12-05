import type { Meta, StoryObj } from "@storybook/react-vite";
import { FavoriteTagButton, FavoriteTagsCard } from "#components/tag-favorites";
import { storyTag } from "#utils/story-data";

const meta = { component: FavoriteTagsCard } satisfies Meta<typeof FavoriteTagsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The favorite tags card. */
export const Default: Story = {};

/** The star that makes a tag a favorite. */
export const Button: Story = { render: () => <FavoriteTagButton kind="tags" tag={storyTag} /> };
