import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingPlacesCheck } from "#components/quality-check/missing-places-check";
import { useStoryAutogroupPhotos } from "#utils/story-compare";

/** The missing places check over every photo. */
function Check() {
  return <MissingPlacesCheck photos={useStoryAutogroupPhotos()} />;
}

const meta = { component: Check } satisfies Meta<typeof Check>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos with no place. */
export const Default: Story = {};
