import type { Meta, StoryObj } from "@storybook/react-vite";
import { RouteSketches, TimelineRouteSketch } from "#components/timeline-route-sketch";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: TimelineRouteSketch,
  args: { day: storyPhotos[0]!.takenAt.toISOString().slice(0, 10) },
  decorators: [
    (Story) => (
      <RouteSketches>
        <Story />
      </RouteSketches>
    ),
  ],
} satisfies Meta<typeof TimelineRouteSketch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's trip lines sketched small, or nothing on a day without any. */
export const Default: Story = {};
