import type { Meta, StoryObj } from "@storybook/react-vite";
import { SeeInGallery } from "#components/gallery/see-in-gallery";
import { storyFile } from "#utils/story-data";

const meta = { component: SeeInGallery, args: { path: storyFile().path } } satisfies Meta<
  typeof SeeInGallery
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link to a photo in the Gallery. */
export const Default: Story = {};

/** To an Undecided photo. */
export const Undecided: Story = { args: { undecided: true } };
