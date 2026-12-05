import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoChoiceGrid } from "#components/PhotoChoiceGrid";
import { storySavedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PhotoChoiceGrid,
  args: { photos: storySavedPhotos, chosen: storySavedPhotos[0]?.path, onChoose: fn() },
} satisfies Meta<typeof PhotoChoiceGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The saved photos to choose from, the first chosen. */
export const Default: Story = {};

/** Some photos can't be chosen, being picked already. */
export const SomeDisabled: Story = {
  args: { disabled: new Set(storySavedPhotos.slice(1, 4).map((photo) => photo.path)) },
};
