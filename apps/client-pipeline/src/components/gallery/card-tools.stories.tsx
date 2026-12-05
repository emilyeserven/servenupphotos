import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardTools } from "#components/gallery/card-tools";
import { storyGalleryFile } from "#utils/story-gallery";

const meta = { component: CardTools, args: { file: storyGalleryFile() } } satisfies Meta<
  typeof CardTools
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The buttons on a Gallery tile. */
export const Default: Story = {};
