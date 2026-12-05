import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ClockPicker } from "#components/timezone-shift/clock-picker";
import { zoneOptions } from "#components/timezone-shift/zone-pickers";
import { useStoryDayPhotos } from "#utils/story-day-photos";

/** Choosing what the camera's clock was set to, for the busiest day. */
function Clock() {
  const { day, photos } = useStoryDayPhotos();
  return (
    <ClockPicker
      photos={photos}
      value={{ kind: "start" }}
      onChange={fn()}
      options={zoneOptions(day)}
      day={day}
    />
  );
}

const meta = { component: Clock } satisfies Meta<typeof Clock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The camera's clock set to the starting zone. */
export const Default: Story = {};
