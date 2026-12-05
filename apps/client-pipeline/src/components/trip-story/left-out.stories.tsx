import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LeftOut } from "#components/trip-story/left-out";
import { storyTripDraft } from "#utils/story-trips";

const meta = {
  component: LeftOut,
  args: {
    draft: {
      ...storyTripDraft,
      items: storyTripDraft.items.map((item, i) => ({ ...item, shown: i > 0 })),
    },
    onChange: fn(),
  },
} satisfies Meta<typeof LeftOut>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos left out of a day's story. */
export const Default: Story = {};
