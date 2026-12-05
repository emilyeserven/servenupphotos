import type { Meta, StoryObj } from "@storybook/react-vite";
import { EditInFlightPhoto } from "#components/edit-in-flight";
import { storyFile } from "#utils/story-data";

const meta = { component: EditInFlightPhoto, args: { path: storyFile().path } } satisfies Meta<
  typeof EditInFlightPhoto
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing a saved photo's data. */
export const Default: Story = {};

/** Editing a photo opened from the Gallery. */
export const FromGallery: Story = { args: { from: "gallery" } };
