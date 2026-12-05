import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShiftPreview } from "#components/timezone-shift/shift-preview";
import { useStoryDayPhotos } from "#utils/story-day-photos";

/** The busiest day's photos, each moved nine hours later. */
function Preview() {
  const { day, photos } = useStoryDayPhotos();
  const plans = photos.slice(0, 4).map((photo) => ({
    day: photo,
    side: "after" as const,
    fixedTime: photo.clockTime,
    value: photo.clockTime,
    minutes: 540,
  }));
  return <ShiftPreview plans={plans} effects={[{ day, kind: "order" }]} />;
}

const meta = { component: Preview } satisfies Meta<typeof Preview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What the shift changes. */
export const Default: Story = {};
