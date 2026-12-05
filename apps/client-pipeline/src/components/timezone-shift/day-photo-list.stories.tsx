import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DayPhotoList } from "#components/timezone-shift/day-photo-list";
import { useStoryDayPhotos } from "#utils/story-day-photos";

/** The busiest day's photos, each before or after the zone change. */
function List() {
  const { photos } = useStoryDayPhotos();
  return <DayPhotoList photos={photos} sides={{}} onChange={fn()} />;
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's photos. */
export const Default: Story = {};
