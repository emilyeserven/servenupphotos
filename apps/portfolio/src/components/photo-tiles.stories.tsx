import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GridTiles } from "#components/photo-tiles";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: GridTiles,
  args: {
    photos: storyPhotos.slice(0, 24),
    mode: "square",
    size: undefined,
    showInfo: false,
    onOpen: fn(),
  },
} satisfies Meta<typeof GridTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Square tiles. */
export const Square: Story = {};

/** Natural rows with captions. */
export const Natural: Story = { args: { mode: "natural", showInfo: true } };

/** Tiles with a badge in each corner. */
export const WithBadge: Story = { args: { badge: () => "12 km" } };
