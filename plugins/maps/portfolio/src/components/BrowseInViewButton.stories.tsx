import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BrowseInViewButton } from "#components/BrowseInViewButton";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: BrowseInViewButton,
  args: { photos: placedPhotos.slice(0, 20), onOpen: fn() },
} satisfies Meta<typeof BrowseInViewButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the photos in view in the viewer. */
export const Default: Story = {};
