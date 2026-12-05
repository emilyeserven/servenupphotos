import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  SavedPhotoPicker,
  SavedPhotoSearch,
  SavedPhotoSquare,
} from "#components/saved-photo-picker";
import { storySavedPhoto } from "#utils/story-data";

const meta = { component: SavedPhotoPicker } satisfies Meta<typeof SavedPhotoPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking a saved photo. */
export const Default: Story = {};

/** The search over saved photos. */
export const Search: Story = { render: () => <SavedPhotoSearch value="kyoto" onChange={fn()} /> };

/** One saved photo's square. */
export const Square: Story = { render: () => <SavedPhotoSquare photo={storySavedPhoto()} /> };
