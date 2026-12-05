import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StoryRows } from "#components/trip-story/story-rows";
import { storyTripDraft } from "#utils/story-trips";

const meta = {
  component: StoryRows,
  args: { draft: storyTripDraft, onChange: fn() },
} satisfies Meta<typeof StoryRows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's photos in rows. */
export const Default: Story = {};
