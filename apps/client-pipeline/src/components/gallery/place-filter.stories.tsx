import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceFilterToggles, PlaceGpsMark, usePlaceFilter } from "#components/gallery/place-filter";
import { storyPublishedFile } from "#utils/story-gallery";

/** The place filter's toggles, kept in the story's URL. */
function Toggles() {
  return <PlaceFilterToggles filter={usePlaceFilter()} />;
}

const meta = { component: Toggles, parameters: { route: { path: "/gallery" } } } satisfies Meta<
  typeof Toggles
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Showing photos with or without a place. */
export const Default: Story = {};

/** The mark on a photo with no GPS. */
export const GpsMark: Story = { render: () => <PlaceGpsMark file={storyPublishedFile()} /> };
