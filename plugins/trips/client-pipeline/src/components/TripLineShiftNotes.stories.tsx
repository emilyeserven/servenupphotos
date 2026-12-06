import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripLineShiftNotes } from "#components/TripLineShiftNotes";
import { useStoryDayPhotos } from "@servenup/client-pipeline/src/utils/story-day-photos";

/** The busiest day's first photos, each moved nine hours later, and the notes on trip lines. */
function Notes() {
  const { photos } = useStoryDayPhotos();
  const plans = photos.slice(0, 4).map((photo) => ({
    day: photo,
    side: "after" as const,
    fixedTime: photo.clockTime,
    value: photo.clockTime,
    minutes: 540,
  }));
  return (
    <ul className="text-muted-foreground flex flex-col gap-2 text-xs">
      <TripLineShiftNotes plans={plans} photos={photos} />
    </ul>
  );
}

const meta = { component: Notes } satisfies Meta<typeof Notes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What a fix does to the trip lines. */
export const Default: Story = {};
