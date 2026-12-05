import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryCard } from "#components/trip-story/story-card";
import { storyTripDay } from "#utils/story-trips";

const meta = { component: StoryCard, args: { day: storyTripDay, trips: [] } } satisfies Meta<
  typeof StoryCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's story, not written yet. */
export const Default: Story = {};
