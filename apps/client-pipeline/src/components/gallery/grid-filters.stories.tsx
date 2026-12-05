import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridFilterBar } from "#components/gallery/grid-filters";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: GridFilterBar,
  args: { photos: storyPhotos },
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof GridFilterBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The portfolio Grid's filters, in the Gallery. */
export const Default: Story = {};

/** Without its frame. */
export const Bare: Story = { args: { bare: true } };
