import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InstagramFeedPreview } from "#components/InstagramFeedPreview";
import { storyDayPost } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  parameters: { route: { path: "/instagram" } },
  component: InstagramFeedPreview,
  args: {
    byDay: new Map(),
    notStored: new Map(),
    posts: new Map([
      ["2026-12-01", [storyDayPost(0)]],
      ["2026-12-03", [storyDayPost(1)]],
    ]),
    today: "2026-12-05",
    onDropPhoto: fn(),
    places: new Map(),
  },
} satisfies Meta<typeof InstagramFeedPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Instagram grid as it will look, with two posts. */
export const Default: Story = {};
