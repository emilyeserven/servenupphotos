import type { Meta, StoryObj } from "@storybook/react-vite";
import { AddPhotoFilters, useAddChoices } from "#components/album-add-filters";
import { storySavedPhotos } from "#utils/story-data";

/** The filters over the photos to add to an album, for the saved photos and a search. */
function AddFilters({ search }: { search: string }) {
  return <AddPhotoFilters choices={useAddChoices(storySavedPhotos, search)} />;
}

const meta = { component: AddFilters, args: { search: "" } } satisfies Meta<typeof AddFilters>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The filters with nothing set. */
export const Default: Story = {};
