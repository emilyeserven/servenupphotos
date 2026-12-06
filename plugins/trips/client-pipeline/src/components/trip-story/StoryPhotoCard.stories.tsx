import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StoryPhotoCard } from "#components/trip-story/StoryPhotoCard";
import { storyTripDraft } from "#utils/story-trips";

const meta = {
  component: StoryPhotoCard,
  args: {
    item: { ...storyTripDraft.items[0]!, text: "We walked up before the crowds." },
    onChange: fn(),
  },
} satisfies Meta<typeof StoryPhotoCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo in a day's story, with its text. */
export const Default: Story = {};
