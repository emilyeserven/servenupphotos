import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridFilterButton } from "#components/gallery/grid-filter-button";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: GridFilterButton,
  args: { photos: storyPhotos, count: 2 },
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof GridFilterButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Grid filters button, with two filters on. */
export const Default: Story = {};
